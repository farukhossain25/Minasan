import { useEffect, useRef, useState } from 'react';
import { Eraser, Eye, EyeOff, Undo2 } from 'lucide-react';
import { NeuButton } from './ui';
import { cn } from '../lib/utils';

export default function DrawingCanvas({ guide, className, initialShowGuide = true }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const strokes = useRef([]);
  const current = useRef([]);
  const [showGuide, setShowGuide] = useState(initialShowGuide);
  const [hasInk, setHasInk] = useState(false);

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
    }
    current.current = [];
    redraw();
  };

  const undo = () => {
    strokes.current.pop();
    setHasInk(strokes.current.length > 0);
    redraw();
  };

  const clear = () => {
    strokes.current = [];
    current.current = [];
    setHasInk(false);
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
      <p className="subtext text-center text-xs">আঙুল বা মাউস দিয়ে ঘরের ভিতরে লেখো ・ ゆびやマウスでかいてみよう</p>
    </div>
  );
}
