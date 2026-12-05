import { useEffect, useMemo, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, Undo2 } from 'lucide-react';
import { NeuButton, ProgressBar } from './ui';
import { cn } from '../lib/utils';
import { scoreDrawing } from '../lib/drawingScore';

export default function DrawingCanvas({ guide, strokeData, className, initialShowGuide = true }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const strokes = useRef([]);
  const current = useRef([]);
  const [showGuide, setShowGuide] = useState(initialShowGuide);
  const [hasInk, setHasInk] = useState(false);
  const [revision, setRevision] = useState(0);
  const result = useMemo(() => {
    if (!hasInk) return null;
    return scoreDrawing(strokes.current, strokeData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasInk, revision, strokeData]);

  const redraw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ea5350';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    strokes.current.forEach((stroke) => {
      if (!stroke.length) return;
      if (stroke.length === 1) {
        ctx.beginPath();
        ctx.fillStyle = ctx.strokeStyle;
        ctx.arc(stroke[0].x, stroke[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      stroke.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
      ctx.stroke();
    });
  };

  useEffect(() => {
    strokes.current = [];
    current.current = [];
    setHasInk(false);
    setRevision((value) => value + 1);
    redraw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guide]);

  const point = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const start = (event) => {
    event.preventDefault();
    canvasRef.current.setPointerCapture(event.pointerId);
    drawing.current = true;
    current.current = [point(event)];
  };

  const move = (event) => {
    if (!drawing.current) return;
    event.preventDefault();
    current.current.push(point(event));
    redraw();
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const stroke = current.current;
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#ea5350';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(stroke[0].x, stroke[0].y);
    stroke.slice(1).forEach((p) => ctx.lineTo(p.x, p.y));
    ctx.stroke();
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    if (current.current.length > 0) {
      strokes.current.push(current.current);
      setHasInk(true);
      setRevision((value) => value + 1);
    }
    current.current = [];
    redraw();
  };

  const undo = () => {
    strokes.current.pop();
    setHasInk(strokes.current.length > 0);
    setRevision((value) => value + 1);
    redraw();
  };

  const clear = () => {
    strokes.current = [];
    current.current = [];
    setHasInk(false);
    setRevision((value) => value + 1);
    redraw();
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="neu-inset relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden rounded-[24px]">
        {showGuide && (
          <div className="jp pointer-events-none absolute inset-0 flex items-center justify-center text-[220px] font-medium leading-none text-[var(--muted)] opacity-[0.13]">{guide}</div>
        )}
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 h-full border-l border-dashed border-[var(--line)]" />
          <div className="absolute left-0 top-1/2 w-full border-t border-dashed border-[var(--line)]" />
        </div>
        <canvas
          ref={canvasRef}
          width={640}
          height={640}
          className="relative h-full w-full touch-none"
          style={{ touchAction: 'none' }}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
          role="img"
          aria-label="হাতে লেখার জায়গা"
        />
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <NeuButton className="!px-3" onClick={undo} disabled={!hasInk}><Undo2 size={16} /> Undo</NeuButton>
        <NeuButton className="!px-3" onClick={clear} disabled={!hasInk}><Eraser size={16} /> মুছো</NeuButton>
        <NeuButton className="!px-3" onClick={() => setShowGuide((v) => !v)}>{showGuide ? <EyeOff size={16} /> : <Eye size={16} />} {showGuide ? 'গাইড লুকাও' : 'গাইড দেখাও'}</NeuButton>
      </div>

      <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-3.5" aria-live="polite">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold">লেখার মিল ・ かきかたチェック</div>
            <div className="subtext mt-0.5 text-[11px]">লেখা শেষে reference-এর সঙ্গে আকৃতির মিল দেখো</div>
          </div>
          <div className="text-2xl font-extrabold text-accent">{result ? `${result.score}%` : '—'}</div>
        </div>
        <ProgressBar value={result?.score || 0} label="লেখার আকৃতির মিল" className="mt-3" />
        {result ? (
          <>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[11px] font-bold">
              <div className="rounded-xl bg-[var(--surface-subtle)] px-2 py-2">
                <div className="text-success">{result.coverage}%</div>
                <div className="subtext mt-0.5">আকৃতি ঢাকা</div>
              </div>
              <div className="rounded-xl bg-[var(--surface-subtle)] px-2 py-2">
                <div className="text-success">{result.precision}%</div>
                <div className="subtext mt-0.5">দাগের নির্ভুলতা</div>
              </div>
            </div>
            <p className="subtext mt-2.5 text-center text-[11px] leading-5">
              {result.score >= 85 ? 'চমৎকার! আকৃতি খুব ভালো মিলেছে।' : result.score >= 60 ? 'ভালো হয়েছে—আরেকবার লিখলে আরও নিখুঁত হবে।' : 'গাইডের ওপর দিয়ে ধীরে আবার চেষ্টা করো।'}
              {' '}Stroke: {result.strokes}/{result.expectedStrokes}
            </p>
          </>
        ) : (
          <p className="subtext mt-2.5 text-center text-[11px] leading-5">আঙুল বা মাউস দিয়ে লেখা শেষ করলেই এখানে মিলের শতকরা দেখা যাবে।</p>
        )}
      </div>
      <p className="subtext text-center text-xs">আঙুল বা মাউস দিয়ে ঘরের ভিতরে লেখো ・ ゆびやマウスでかいてみよう</p>
    </div>
  );
}
