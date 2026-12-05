import { useMemo } from 'react';
import { useProgress } from '../context/ProgressContext';
import { hasKanji, kanaOf } from '../lib/japanese';
import { cn } from '../lib/utils';

// Kana-first Japanese: the reading is always visible; Kanji is an optional aid.
export default function KanaText({
  jp,
  romaji,
  showKanji: forcedShowKanji,
  className,
  kanaClassName,
  kanjiClassName,
}) {
  const { progress } = useProgress();
  const showKanji = forcedShowKanji ?? progress.showKanji;
  const kana = useMemo(() => kanaOf(jp, romaji), [jp, romaji]);

  return (
    <span className={cn('wrap-anywhere', className)}>
      <span lang="ja" className={cn('jp', kanaClassName)}>{kana}</span>
      {showKanji && hasKanji(jp) && (
        <span lang="ja" className={cn('jp ml-1.5 text-[0.68em] font-semibold text-[var(--muted)]', kanjiClassName)}>
          （{jp}）
        </span>
      )}
    </span>
  );
}

export function KanjiToggle({ className, compact = false }) {
  const { progress, toggleKanji } = useProgress();
  const visible = Boolean(progress.showKanji);
  return (
    <button
      type="button"
      onClick={toggleKanji}
      className={cn('neu-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-extrabold', visible && 'pressed text-accent', className)}
      aria-pressed={visible}
      title="かんじ দেখানো / লুকানো"
    >
      <span className="jp">{visible ? 'かんじ' : 'かな'}</span>
      {!compact && <span>{visible ? 'লুকাও' : 'দেখাও'}</span>}
    </button>
  );
}
