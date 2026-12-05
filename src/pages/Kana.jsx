import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { KANA_STROKES } from '../data/kanaStrokes';
import { HIRAGANA, KATAKANA } from '../data/kana';
import { useSpeech } from '../context/SpeechContext';
import { useContent } from '../context/ContentContext';
import { isContentHidden } from '../lib/contentVisibility';
import { FlowNav } from '../components/LearningFlow';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import StrokePlayer from '../components/StrokePlayer';
import DrawingCanvas from '../components/DrawingCanvas';
import { cn } from '../lib/utils';

export default function Kana() {
  const [mode, setMode] = useState('h');
  const [selected, setSelected] = useState('あ');
  const [dialogOpen, setDialogOpen] = useState(false);
  const { speak } = useSpeech();
  const { hiddenItems } = useContent();
  const sourceList = mode === 'h' ? HIRAGANA : KATAKANA;
  const list = useMemo(() => sourceList.filter(([kana]) => !isContentHidden(hiddenItems, 'ALL', 'kana', mode, kana)), [sourceList, hiddenItems, mode]);
  const romaji = useMemo(() => list.find(([k]) => k === selected)?.[1] || '', [list, selected]);
  const index = list.findIndex(([k]) => k === selected);
  const strokeData = KANA_STROKES[mode][selected];
  const triggerRef = useRef(null);

  useEffect(() => {
    if (!list.some(([kana]) => kana === selected)) setSelected(mode === 'h' ? 'あ' : 'ア');
  }, [list, mode, selected]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setSelected(nextMode === 'h' ? 'あ' : 'ア');
    setDialogOpen(false);
  };

  const go = (delta) => {
    if (!list.length) { setDialogOpen(false); return; }
    const safeIndex = index < 0 ? 0 : index;
    const next = (safeIndex + delta + list.length) % list.length;
    setSelected(list[next][0]);
  };

  const openKana = (kana, trigger) => {
    if (trigger) triggerRef.current = trigger;
    setSelected(kana);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'কানা' }]} />
      <SectionTitle
        jp="かな"
        bn="হিরাগানা / কাতাকানা ・ かきかた"
        sub="যে অক্ষর শিখবে সেটিতে চাপো — stroke order, নিজে লেখা ও মিলের হিসাব popup-এ খুলবে।"
        action={(
          <div className="neu-inset flex rounded-2xl p-1">
            <button onClick={() => switchMode('h')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'h' ? 'neu-btn text-accent' : 'subtext')}>ひらがな</button>
            <button onClick={() => switchMode('k')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'k' ? 'neu-btn text-accent' : 'subtext')}>カタカナ</button>
          </div>
        )}
      />

      <NeuCard className="!p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['১', 'Stroke order দেখো', '«অটো» চাপলে ১ → ২ → ৩ ক্রমে আঁকা দেখাবে।'],
            ['২', 'গাইড রেখে লেখো', 'Popup-এর ঘরে আঙুল বা মাউস দিয়ে লেখো।'],
            ['৩', 'মিল দেখো', 'লেখা শেষে কত শতাংশ আকৃতি মিলেছে তা দেখো।'],
          ].map(([n, title, text]) => (
            <div key={n} className="neu-sm flex gap-3 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-fill text-sm font-extrabold text-white">{n}</span>
              <span><span className="block text-sm font-extrabold">{title}</span><span className="subtext mt-0.5 block text-xs leading-5">{text}</span></span>
            </div>
          ))}
        </div>
      </NeuCard>

      <NeuCard className="!p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-extrabold">অক্ষর বাছো ・ もじをえらぼう</h2>
          <span className="subtext text-xs">{list.length}টি অক্ষর</span>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {list.map(([kana, ro]) => (
            <button
              key={kana}
              onClick={(event) => openKana(kana, event.currentTarget)}
              aria-pressed={selected === kana}
              aria-haspopup="dialog"
              aria-label={`${kana} ・ ${ro}`}
              className={cn('min-h-[54px] rounded-[13px] border px-1 py-2 text-center transition', selected === kana ? 'border-accent bg-accent/10 text-accent shadow-sm' : 'border-[var(--line)] bg-[var(--surface)] hover:border-accent/40')}
            >
              <span lang="ja" className="jp block text-xl font-extrabold">{kana}</span>
              <span className="subtext block text-[10px] font-bold">{ro}</span>
            </button>
          ))}
        </div>
        <p className="subtext mt-3 text-center text-[11px]">👆 যে কোনো অক্ষর চাপো — লেখার প্রক্রিয়া, অনুশীলন ও মিল popup-এ খুলবে</p>
      </NeuCard>

      <FlowNav current="kana" />

      {dialogOpen && (
        <KanaDialog
          char={selected}
          romaji={romaji}
          mode={mode}
          index={index}
          total={list.length}
          strokeData={strokeData}
          onClose={() => setDialogOpen(false)}
          onPrev={() => go(-1)}
          onNext={() => go(1)}
          onSpeak={() => speak(selected)}
          returnFocusRef={triggerRef}
        />
      )}
    </div>
  );
}

function KanaDialog({ char, romaji, mode, index, total, strokeData, onClose, onPrev, onNext, onSpeak, returnFocusRef }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const handlersRef = useRef({ onClose, onPrev, onNext });
  handlersRef.current = { onClose, onPrev, onNext };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused = document.activeElement;
    const appRoot = document.getElementById('root');
    const previousInert = appRoot?.inert;
    if (appRoot) appRoot.inert = true;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const focusableElements = () => {
      const candidates = [...(dialogRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) || [])];
      const layoutAvailable = document.body.getClientRects().length > 0;
      return candidates.filter((node) => {
        if (node.getAttribute('aria-hidden') === 'true' || node.closest('[hidden]')) return false;
        const style = window.getComputedStyle(node);
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return !layoutAvailable || node.getClientRects().length > 0;
      });
    };

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        handlersRef.current.onClose();
        return;
      }
      if (event.key === 'Tab') {
        const focusable = focusableElements();
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
          event.preventDefault();
          first.focus();
        }
        return;
      }
      if (event.key === 'ArrowRight') handlersRef.current.onNext();
      if (event.key === 'ArrowLeft') handlersRef.current.onPrev();
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (appRoot) appRoot.inert = Boolean(previousInert);
      window.removeEventListener('keydown', onKey);
      const restoreTarget = returnFocusRef?.current || previouslyFocused;
      if (restoreTarget instanceof HTMLElement && document.contains(restoreTarget)) restoreTarget.focus();
    };
    // The dialog owns one focus trap for its lifetime; handlers stay current
    // through handlersRef while previous/next changes the active character.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex items-stretch justify-center bg-[#17202c]/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="kana-dialog-title"
        aria-describedby="kana-dialog-description"
        className="flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-[var(--surface)] sm:h-auto sm:max-h-[94dvh] sm:rounded-[22px] sm:border sm:border-[var(--line)] sm:shadow-dialog"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--line)] px-4 py-3 md:px-6">
          <span lang="ja" className="jp text-5xl font-extrabold text-accent">{char}</span>
          <div className="min-w-0 flex-1">
            <h2 id="kana-dialog-title" className="text-xl font-extrabold md:text-2xl">{romaji}</h2>
            <p id="kana-dialog-description" className="subtext text-[11px] md:text-xs">
              {mode === 'h' ? 'হিরাগানা' : 'কাতাকানা'} ・ {index + 1}/{total} ・ {strokeData?.s.length || 0}টি stroke ・ <span className="jp">かなカード</span>
            </p>
          </div>
          <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={onSpeak} aria-label="অক্ষরটির উচ্চারণ শোনো"><Volume2 size={19} /></button>
          <button ref={closeRef} className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center" onClick={onClose} aria-label="বন্ধ করো"><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-6 md:py-5">
          <div className="neu-inset rounded-2xl p-4 text-sm leading-7">
            <b className="text-accent">💡 শেখার নিয়ম:</b> আগে stroke order দেখো, তারপর গাইড রেখে লেখো। শেষে গাইড লুকিয়ে নিজে লিখে মিলের হিসাব দেখো।
          </div>
          <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
            <section className="neu-sm p-4">
              <div className="mb-3">
                <div className="jp text-xs font-bold text-accent">かきじゅん</div>
                <h3 className="text-lg font-extrabold">ধাপে ধাপে লেখার প্রক্রিয়া</h3>
              </div>
              <StrokePlayer char={char} data={strokeData} />
            </section>

            <section className="neu-sm p-4">
              <div className="mb-3">
                <div className="jp text-xs font-bold text-accent">れんしゅう</div>
                <h3 className="text-lg font-extrabold">নিজে লেখো ・ かいてみよう</h3>
              </div>
              <p className="subtext mb-3 text-xs leading-5">গাইড দেখে লেখো, তারপর «গাইড লুকাও» চাপো। লেখা শেষে কত শতাংশ আকৃতি মিলেছে দেখো।</p>
              <DrawingCanvas key={char} guide={char} strokeData={strokeData} />
            </section>
          </div>
        </div>

        <div className="shrink-0 border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 safe-bottom md:px-6">
          <div className="grid grid-cols-2 items-center gap-2">
            <NeuButton onClick={onPrev} aria-label="আগের অক্ষর"><ChevronLeft size={17} /> আগের</NeuButton>
            <NeuButton onClick={onNext} aria-label="পরের অক্ষর">পরের <ChevronRight size={17} /></NeuButton>
          </div>
          <p className="subtext mt-2 text-center text-[10px]">কীবোর্ড: ← আগের ・ → পরের ・ Esc বন্ধ</p>
        </div>
      </section>
    </div>,
    document.body,
  );
}
