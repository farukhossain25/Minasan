// Lightweight, local handwriting-shape scoring for Kana and Kanji practice.
// The KanjiVG paths are sampled into polylines and compared with the learner's
// pointer strokes. No drawing ever leaves the device.

const NUMBER = /^[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?$/i;

function isCommand(token) {
  return /^[a-z]$/i.test(token);
}

function cubicPoint(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  return {
    x: mt ** 3 * p0.x + 3 * mt ** 2 * t * p1.x + 3 * mt * t ** 2 * p2.x + t ** 3 * p3.x,
    y: mt ** 3 * p0.y + 3 * mt ** 2 * t * p1.y + 3 * mt * t ** 2 * p2.y + t ** 3 * p3.y,
  };
}

function quadraticPoint(p0, p1, p2, t) {
  const mt = 1 - t;
  return {
    x: mt ** 2 * p0.x + 2 * mt * t * p1.x + t ** 2 * p2.x,
    y: mt ** 2 * p0.y + 2 * mt * t * p1.y + t ** 2 * p2.y,
  };
}

/**
 * Convert the SVG path commands used by KanjiVG/KanaVG into sampled polylines.
 * Supports moveto, lines, cubic/quadratic Bézier curves and close-path.
 */
export function sampleSvgPath(d, curveSteps = 12) {
  const tokens = String(d || '').match(/[a-z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:e[-+]?\d+)?/gi) || [];
  let index = 0;
  let command = null;
  let current = { x: 0, y: 0 };
  let subpathStart = current;
  let lastCubicControl = null;
  let lastQuadraticControl = null;
  const polylines = [];
  let line = [];

  const startLine = (point) => {
    line = [point];
    polylines.push(line);
  };
  const addPoint = (point) => {
    if (!line.length) startLine({ ...current });
    line.push(point);
    current = point;
  };
  const take = (count) => {
    if (index + count > tokens.length) return null;
    const values = [];
    for (let offset = 0; offset < count; offset += 1) {
      if (isCommand(tokens[index + offset]) || !NUMBER.test(tokens[index + offset])) return null;
      values.push(Number(tokens[index + offset]));
    }
    index += count;
    return values;
  };

  while (index < tokens.length) {
    if (isCommand(tokens[index])) {
      command = tokens[index];
      index += 1;
      if (command === 'Z' || command === 'z') {
        if (line.length) line.push({ ...subpathStart });
        current = { ...subpathStart };
        command = null;
        lastCubicControl = null;
        lastQuadraticControl = null;
        continue;
      }
    }
    if (!command) break;

    const relative = command === command.toLowerCase();
    const upper = command.toUpperCase();
    const point = (x, y) => ({ x: relative ? current.x + x : x, y: relative ? current.y + y : y });

    if (upper === 'M') {
      const values = take(2);
      if (!values) break;
      const next = point(values[0], values[1]);
      current = next;
      subpathStart = { ...next };
      startLine(next);
      command = relative ? 'l' : 'L';
      lastCubicControl = null;
      lastQuadraticControl = null;
    } else if (upper === 'L') {
      const values = take(2);
      if (!values) break;
      addPoint(point(values[0], values[1]));
      lastCubicControl = null;
      lastQuadraticControl = null;
    } else if (upper === 'H') {
      const values = take(1);
      if (!values) break;
      addPoint({ x: relative ? current.x + values[0] : values[0], y: current.y });
      lastCubicControl = null;
      lastQuadraticControl = null;
    } else if (upper === 'V') {
      const values = take(1);
      if (!values) break;
      addPoint({ x: current.x, y: relative ? current.y + values[0] : values[0] });
      lastCubicControl = null;
      lastQuadraticControl = null;
    } else if (upper === 'C' || upper === 'S') {
      const count = upper === 'C' ? 6 : 4;
      const values = take(count);
      if (!values) break;
      const start = { ...current };
      const control1 = upper === 'C'
        ? point(values[0], values[1])
        : (lastCubicControl ? { x: 2 * current.x - lastCubicControl.x, y: 2 * current.y - lastCubicControl.y } : { ...current });
      const control2 = upper === 'C' ? point(values[2], values[3]) : point(values[0], values[1]);
      const end = upper === 'C' ? point(values[4], values[5]) : point(values[2], values[3]);
      if (!line.length) startLine(start);
      for (let step = 1; step <= curveSteps; step += 1) line.push(cubicPoint(start, control1, control2, end, step / curveSteps));
      current = end;
      lastCubicControl = control2;
      lastQuadraticControl = null;
    } else if (upper === 'Q' || upper === 'T') {
      const count = upper === 'Q' ? 4 : 2;
      const values = take(count);
      if (!values) break;
      const start = { ...current };
      const control = upper === 'Q'
        ? point(values[0], values[1])
        : (lastQuadraticControl ? { x: 2 * current.x - lastQuadraticControl.x, y: 2 * current.y - lastQuadraticControl.y } : { ...current });
      const end = upper === 'Q' ? point(values[2], values[3]) : point(values[0], values[1]);
      if (!line.length) startLine(start);
      for (let step = 1; step <= curveSteps; step += 1) line.push(quadraticPoint(start, control, end, step / curveSteps));
      current = end;
      lastQuadraticControl = control;
      lastCubicControl = null;
    } else if (upper === 'A') {
      // Kana/KanjiVG do not use arcs. Keep the parser total by treating an
      // unsupported arc as its endpoint rather than failing the whole score.
      const values = take(7);
      if (!values) break;
      addPoint(point(values[5], values[6]));
      lastCubicControl = null;
      lastQuadraticControl = null;
    } else {
      command = null;
    }
  }

  return polylines.filter((polyline) => polyline.length > 0);
}

function interpolateLine(points, step = 2) {
  if (!points.length) return [];
  const output = [{ ...points[0] }];
  for (let index = 1; index < points.length; index += 1) {
    const from = points[index - 1];
    const to = points[index];
    const distance = Math.hypot(to.x - from.x, to.y - from.y);
    const pieces = Math.max(1, Math.ceil(distance / step));
    for (let piece = 1; piece <= pieces; piece += 1) {
      output.push({
        x: from.x + ((to.x - from.x) * piece) / pieces,
        y: from.y + ((to.y - from.y) * piece) / pieces,
      });
    }
  }
  return output;
}

function distanceToSegmentSquared(point, start, end) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  if (!dx && !dy) return (point.x - start.x) ** 2 + (point.y - start.y) ** 2;
  const t = Math.max(0, Math.min(1, ((point.x - start.x) * dx + (point.y - start.y) * dy) / (dx ** 2 + dy ** 2)));
  return (point.x - (start.x + t * dx)) ** 2 + (point.y - (start.y + t * dy)) ** 2;
}

function distanceToPolylines(point, polylines) {
  let best = Infinity;
  polylines.forEach((polyline) => {
    if (polyline.length === 1) {
      best = Math.min(best, (point.x - polyline[0].x) ** 2 + (point.y - polyline[0].y) ** 2);
      return;
    }
    for (let index = 1; index < polyline.length; index += 1) {
      best = Math.min(best, distanceToSegmentSquared(point, polyline[index - 1], polyline[index]));
    }
  });
  return Math.sqrt(best);
}

/**
 * Score the shape of a learner's drawing against KanjiVG reference strokes.
 * Returns null when no reference or no learner ink is available.
 *
 * coverage: how much of the reference shape was written
 * precision: how much of the learner's ink is near the reference shape
 * score: balanced F1 of the two, expressed as a percentage
 */
export function scoreDrawing(userStrokes, reference, {
  canvasSize = 640,
  referenceSize = 109,
  tolerance = 9,
} = {}) {
  if (!reference?.s?.length || !userStrokes?.length) return null;
  const scale = referenceSize / canvasSize;
  const user = userStrokes
    .filter((stroke) => stroke?.length)
    .map((stroke) => stroke.map((point) => ({ x: point.x * scale, y: point.y * scale })));
  if (!user.length) return null;

  const referenceLines = reference.s.flatMap((path) => sampleSvgPath(path));
  if (!referenceLines.length) return null;
  const referenceSamples = referenceLines.flatMap((polyline) => interpolateLine(polyline));
  const userSamples = user.flatMap((polyline) => interpolateLine(polyline));
  if (!referenceSamples.length || !userSamples.length) return null;

  const coveredReference = referenceSamples.filter((point) => distanceToPolylines(point, user) <= tolerance).length;
  const preciseUser = userSamples.filter((point) => distanceToPolylines(point, referenceLines) <= tolerance).length;
  const coverage = coveredReference / referenceSamples.length;
  const precision = preciseUser / userSamples.length;
  const score = coverage + precision > 0 ? (2 * coverage * precision) / (coverage + precision) : 0;

  return {
    score: Math.round(score * 100),
    coverage: Math.round(coverage * 100),
    precision: Math.round(precision * 100),
    strokes: user.length,
    expectedStrokes: reference.s.length,
  };
}
