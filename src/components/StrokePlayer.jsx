import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { NeuButton } from './ui';
import { cn } from '../lib/utils';

export default function StrokePlayer({ char, data, className }) {
  const strokes = data?.s || [];
  const numbers = data?.n || [];
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => { setStep(0); setPlaying(false); }, [char, data]);

  useEffect(() => {
    if (!playing) return undefined;
    if (step >= strokes.length - 1) { setPlaying(false); return undefined; }
    const timer = setTimeout(() => setStep((s) => Math.min(s + 1, strokes.length - 1)), 950);
    return () => clearTimeout(timer);
  }, [playing, step, strokes.length]);

  const currentNumber = useMemo(() => numbers[step]?.[2] || String(step + 1), [numbers, step]);

  if (!strokes.length) return null;

  const togglePlayback = () => {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= strokes.length - 1) setStep(0);
    setPlaying(true);
  };

  return (
    <div className={cn('space-y-3', className)}>
      <div className="neu-inset relative mx-auto aspect-square w-full max-w-[320px] overflow-hidden rounded-[24px]">
        <svg viewBox="0 0 109 109" className="h-full w-full" role="img" aria-label={`${char} লেখার ধাপ ${step + 1} / ${strokes.length}`}>
          <line x1="54.5" y1="0" x2="54.5" y2="109" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
          <line x1="0" y1="54.5" x2="109" y2="54.5" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 4" />
          <rect x="3" y="3" width="103" height="103" rx="8" fill="none" stroke="currentColor" strokeOpacity="0.08" />
          {strokes.map((d, i) => (
            <path
              key={`${char}-${i}`}
              d={d}
              pathLength="1"
              fill="none"
              stroke={i <= step ? 'var(--accent)' : 'currentColor'}
              strokeOpacity={i <= step ? 1 : 0.16}
              strokeWidth={i === step ? 4.2 : 3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className={i === step ? 'stroke-current' : ''}
              style={i === step ? { strokeDasharray: 1 } : undefined}
            />
          ))}
          {numbers.map(([x, y, num], i) => (
            <text key={i} x={x} y={y} fontSize="7" fontWeight="700" fill={i === step ? 'var(--accent)' : 'currentColor'} opacity={i === step ? 1 : 0.35}>{num}</text>
          ))}
        </svg>
        <div className="absolute right-3 top-3 rounded-full bg-accent-fill px-2.5 py-1 text-[11px] font-extrabold text-white">{Math.min(step + 1, strokes.length)}/{strokes.length}</div>
      </div>
      <div className="text-center">
        <div className="font-extrabold" aria-live="polite">ধাপ {currentNumber} ・ <span className="jp">かきじゅん</span></div>
        <p className="subtext text-xs">লাল stroke-টা আগে আঁকো, তারপর «পরের ধাপ» চাপো</p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <NeuButton className="!px-3" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}><ChevronLeft size={16} /> আগের</NeuButton>
        <NeuButton className="!px-3" onClick={togglePlayback} aria-label={playing ? 'stroke animation থামাও' : 'stroke animation চালাও'}>{playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'থামাও' : 'অটো'}</NeuButton>
        <NeuButton className="!px-3" onClick={() => setStep((s) => Math.min(strokes.length - 1, s + 1))} disabled={step >= strokes.length - 1}>পরের ধাপ <ChevronRight size={16} /></NeuButton>
        <NeuButton className="!px-3" onClick={() => { setStep(0); setPlaying(false); }}><RotateCcw size={16} /> আবার</NeuButton>
      </div>
      <p className="subtext text-center text-[10px]">Stroke data: KanjiVG (CC BY-SA 3.0)</p>
    </div>
  );
}
