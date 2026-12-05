import { describe, expect, it } from 'vitest';
import { KANA_STROKES } from '../data/kanaStrokes';
import { KANJI_STROKES } from '../data/kanjiStrokes';
import { sampleSvgPath, scoreDrawing } from '../lib/drawingScore';

function trace(reference) {
  return reference.s.map((path) => sampleSvgPath(path).flat().map((point) => ({
    x: (point.x / 109) * 640,
    y: (point.y / 109) * 640,
  })));
}

describe('local handwriting shape scoring', () => {
  it('recognizes an exact trace for every Kana and Kanji reference', () => {
    const references = [
      ...Object.values(KANA_STROKES.h),
      ...Object.values(KANA_STROKES.k),
      ...Object.values(KANJI_STROKES),
    ];
    references.forEach((reference) => {
      expect(scoreDrawing(trace(reference), reference)?.score).toBe(100);
    });
  });

  it('penalizes a drawing placed away from the reference', () => {
    const reference = KANA_STROKES.h['あ'];
    const shifted = trace(reference).map((stroke) => stroke.map((point) => ({ ...point, x: point.x + 320 })));
    const result = scoreDrawing(shifted, reference);
    expect(result.score).toBeLessThan(20);
    expect(result.coverage).toBeLessThan(20);
    expect(result.precision).toBeLessThan(20);
  });

  it('returns null before there is ink or reference data', () => {
    expect(scoreDrawing([], KANA_STROKES.h['あ'])).toBeNull();
    expect(scoreDrawing([[{ x: 100, y: 100 }]], null)).toBeNull();
  });
});
