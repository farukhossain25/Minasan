import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { Check, CheckCircle2, ChevronLeft, ChevronRight, Search, Volume2, X } from 'lucide-react';
import { KANJI } from '../data/kanji';
import { KANJI_STROKES } from '../data/kanjiStrokes';
import { memoryFor } from '../data/kanjiMemory';
import { KANJI_EXAMPLES } from '../data/kanjiExamples';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, ProgressBar, SectionTitle } from '../components/ui';
import StrokePlayer from '../components/StrokePlayer';
import DrawingCanvas from '../components/DrawingCanvas';
import { lessonKana } from '../lib/japanese';
import { cn, lessonList } from '../lib/utils';

const data = { N5, N4 };

export default function Kanji() {
  const { level: levelParam } = useParams();
  const navigate = useNavigate();
  const { progress, setLevel, markKanjiLearned } = useProgress();
  const { speak } = useSpeech();
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const list = KANJI[level];
  const [selected, setSelected] = useState(list[0].k);
  const [query, setQuery] = useState('');
  const [memoryMode, setMemoryMode] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const current = list.find((x) => x.k === selected) || list[0];
  const index = list.findIndex((x) => x.k === current.k);
  const learned = Boolean(progress.kanjiLearned?.[level]?.[current.k]);
  const learnedCount = Object.keys(progress.kanjiLearned?.[level] || {}).length;

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    setSelected(KANJI[level][0].k);
    setQuery('');
    setMemoryMode(false);
    setDialogOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((x) => `${x.k} ${x.bn} ${x.kun.join(' ')} ${x.on.join(' ')}`.toLowerCase().includes(q));
  }, [list, query]);

  const examples = useMemo(() => {
    const lessons = lessonList(data, level);
    const lessonByWord = new Map();
    lessons.forEach((lesson) => {
      lesson.v.forEach((word) => {
        if (!lessonByWord.has(word[0])) lessonByWord.set(word[0], lesson.n);
      });
    });
    const curated = (KANJI_EXAMPLES[current.k] || []).map((word) => ({
      w: word,
      lesson: lessonByWord.get(word[0]) || null,
    }));
    const fromLessons = [];
    lessons.forEach((lesson) => {
      lesson.v.forEach((w) => {
        if (w[0].includes(current.k) && fromLessons.length < 6) fromLessons.push({ w, lesson: lesson.n });
      });
    });
    // A curated word can also occur in the textbook. Show it once only.
    const seen = new Set();
    return [...curated, ...fromLessons].filter(({ w }) => {
      if (seen.has(w[0])) return false;
      seen.add(w[0]);
      return true;
    }).slice(0, 6);
  }, [level, current]);

  const go = (delta) => {
    setMemoryMode(false);
    setSelected(list[(index + delta + list.length) % list.length].k);
  };

  const dialogTriggerRef = useRef(null);
  const openKanji = (kanji, trigger) => {
    if (trigger) dialogTriggerRef.current = trigger;
    setSelected(kanji);
    setMemoryMode(false);
    setDialogOpen(true);
  };

  const learnAndNext = () => {
    markKanjiLearned(level, current.k);
    go(1);
  };

  const chooseLevel = (nextLevel) => {
    setLevel(nextLevel);
    setSelected(KANJI[nextLevel][0].k);
    setDialogOpen(false);
    navigate(`/kanji/${nextLevel}`);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: `${level} কাঞ্জি` }]} />
      <SectionTitle
        jp="かんじ"
        bn="কাঞ্জি ・ かんじのかきかた"
        sub={`${level}-এর ${list.length}টি কাঞ্জি — বাংলা অর্থ, পড়া, stroke order ও হাতে লেখার অনুশীলন`}
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => chooseLevel(lv)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />

      <NeuCard className="!p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold">কাঞ্জি মাথায় ঢোকানোর ৪ ধাপ ・ おぼえかた</h2>
            <p className="subtext mt-1 text-xs">একটি কাঞ্জি চাপলেই popup-এ লেখা, অনুশীলন ও উদাহরণ পাবেন।</p>
          </div>
          <div className="min-w-[160px] flex-1 sm:max-w-[230px]">
            <div className="mb-1.5 flex justify-between text-[11px] font-bold">
              <span className="subtext">শেখা হয়েছে</span>
              <span className="text-success">{learnedCount}/{list.length}</span>
            </div>
            <ProgressBar value={(learnedCount / list.length) * 100} />
          </div>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['১', 'ছবি + অর্থ', 'কাঞ্জির দিকে তাকিয়ে বাংলা অর্থটা একটি ছবির মতো কল্পনা করো।'],
            ['২', 'পড়া বলো', 'কুন/অন পড়া শুনে ৩ বার জোরে বলো — শুধু চোখে নয়, মুখেও।'],
            ['৩', 'ধাপে লেখো', 'লাল stroke আগে, তারপর পরেরটা। Auto চালিয়ে দেখো।'],
            ['৪', 'না দেখে লেখো', 'গাইড লুকিয়ে মনে করে লেখো। ভুল হলে আবার stroke দেখো।'],
          ].map(([n, title, text]) => (
            <div key={n} className="neu-sm flex gap-3 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-fill text-sm font-extrabold text-white">{n}</span>
              <span><span className="block text-sm font-extrabold">{title}</span><span className="subtext mt-0.5 block text-xs leading-5">{text}</span></span>
            </div>
          ))}
        </div>
        <p className="subtext mt-3 text-xs leading-6">রিভিশন: আজ → ১০ মিনিট পর → কাল → ৩ দিন পর → ৭ দিন পর। প্রতিবার আগে উত্তর মনে করার চেষ্টা, তারপর দেখো।</p>
      </NeuCard>

      <NeuCard className="!p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="neu-inset flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-4 py-1">
            <Search size={18} className="subtext" />
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="かんじ, বাংলা অর্থ বা পড়া দিয়ে খোঁজো…" aria-label="কাঞ্জি খুঁজুন" autoComplete="off" className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
          </div>
          <span className="subtext text-xs">{filtered.length}টি কাঞ্জি</span>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {filtered.map((x) => {
            const done = Boolean(progress.kanjiLearned?.[level]?.[x.k]);
            return (
              <button
                key={x.k}
                onClick={(event) => openKanji(x.k, event.currentTarget)}
                aria-label={`কাঞ্জি ${x.k} ・ ${x.bn}`}
                aria-pressed={selected === x.k}
                className={cn('relative min-h-[58px] rounded-[13px] border px-1 py-2.5 text-center transition', selected === x.k ? 'border-accent bg-accent/10 text-accent' : 'border-[var(--line)] bg-[var(--surface)] hover:border-accent/40')}
              >
                {done && <CheckCircle2 size={12} className="absolute right-1 top-1 text-success" aria-label="শেখা হয়েছে" />}
                <span lang="ja" className="jp block text-xl font-extrabold">{x.k}</span>
                <span className="subtext block text-[9px] leading-tight">{x.stroke}かく</span>
              </button>
            );
          })}
        </div>
        {filtered.length === 0 && <p className="subtext py-4 text-center text-sm">কিছু পাওয়া যায়নি</p>}
        <p className="subtext mt-3 text-center text-[11px]">👆 যে কোনো কাঞ্জি চাপো — লেখা, হাতের অনুশীলন ও উদাহরণ popup-এ খুলবে</p>
      </NeuCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <NeuCard>
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-4">
              <span className="jp text-6xl font-extrabold text-accent">{current.k}</span>
              <div>
                <div className="text-xl font-extrabold">{current.bn}</div>
                <div className="subtext text-xs">{current.stroke}টি stroke ・ {level} {learned && '・ ✅ শেখা হয়েছে'}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <NeuButton className="!min-w-[44px] !px-3" onClick={() => go(-1)} aria-label="আগের কাঞ্জি"><ChevronLeft size={16} /></NeuButton>
              <button className="neu-btn flex h-11 w-11 items-center justify-center text-accent" onClick={() => speak(current.k)} aria-label="শোনো"><Volume2 size={18} /></button>
              <NeuButton className="!min-w-[44px] !px-3" onClick={() => go(1)} aria-label="পরের কাঞ্জি"><ChevronRight size={16} /></NeuButton>
            </div>
          </div>
          <div className="neu-inset mb-4 rounded-2xl p-3 text-sm leading-7"><b>মনে রাখার কৌশল:</b> {memoryFor(current)}</div>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">くんよみ ・ কুন-য়োমি</div>
              <div className="jp mt-1 font-bold wrap-anywhere">{current.kun.length ? current.kun.join('、') : '—'}</div>
            </div>
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">おんよみ ・ অন-য়োমি</div>
              <div className="jp mt-1 font-bold wrap-anywhere">{current.on.length ? current.on.join('、') : '—'}</div>
            </div>
          </div>
          <StrokePlayer char={current.k} data={KANJI_STROKES[current.k]} />
        </NeuCard>

        <div className="space-y-5">
          <NeuCard>
            <h3 className="mb-1 text-lg font-extrabold">নিজে লেখো ・ かいてみよう</h3>
            <p className="subtext mb-4 text-sm">Stroke order মিলিয়ে গাইডের ওপর দিয়ে লেখো, তারপর গাইড লুকিয়ে আবার চেষ্টা করো।</p>
            <div className="mb-3 flex flex-wrap gap-2">
              <NeuButton className="!px-3" onClick={() => setMemoryMode((value) => !value)}>{memoryMode ? 'গাইড দেখাও' : 'না দেখে লেখার পরীক্ষা'}</NeuButton>
            </div>
            <DrawingCanvas key={`${current.k}-${memoryMode}`} guide={current.k} initialShowGuide={!memoryMode} />
          </NeuCard>
          <NeuCard>
            <h3 className="mb-3 font-extrabold">শব্দের ভিতরে ・ たんご</h3>
            <ExampleList examples={examples} level={level} />
          </NeuCard>
        </div>
      </div>

      <FlowNav level={level} current="kanji" />

      {dialogOpen && (
        <KanjiDialog
          current={current}
          index={index}
          total={list.length}
          level={level}
          examples={examples}
          learned={learned}
          onClose={() => setDialogOpen(false)}
          onPrev={() => go(-1)}
          onNext={() => go(1)}
          onLearnNext={learnAndNext}
          returnFocusRef={dialogTriggerRef}
        />
      )}
    </div>
  );
}

function ExampleList({ examples, level }) {
  const { speak } = useSpeech();
  if (!examples.length) return <p className="subtext text-sm">এই লেভেলে এই কাঞ্জির শব্দ নেই।</p>;
  return (
    <div className="space-y-3">
      {examples.map(({ w, lesson }, i) => (
        <article key={`${w[0]}-${lesson}-${i}`} className="rounded-[15px] border border-[var(--line)] bg-[var(--surface)] p-3.5">
          <div className="kanji-example">
            <div className="kanji-example__content">
              <button type="button" onClick={() => speak(w[0])} className="block w-full min-w-0 text-left" aria-label={`${w[1]} উচ্চারণ ও অর্থ শোনো`}>
                <span className="kanji-example__jp jp"><KanaText jp={w[0]} romaji={w[1]} /></span>
                <span className="romaji kanji-example__romaji">{w[1]}</span>
                <span className="kanji-example__meaning text-sm font-semibold leading-6 text-success">{w[3]}</span>
              </button>
              <div className="kanji-example__meta">
                <span className="badge badge-accent !min-h-[24px] !px-2.5 !py-0 text-[10px]">{level}</span>
                {lesson ? (
                  <span className="badge !min-h-[24px] !px-2.5 !py-0 text-[10px] jp">{lessonKana(lesson)}か</span>
                ) : (
                  <span className="badge !min-h-[24px] !px-2.5 !py-0 text-[10px] jp">れい ・ উদাহরণ</span>
                )}
              </div>
            </div>
            <button
              type="button"
              className="icon-btn !h-11 !w-11 text-accent"
              onClick={() => speak(w[0])}
              aria-label={`${w[1]} শোনো`}
            >
              <Volume2 size={18} />
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

function KanjiDialog({ current, index, total, level, examples, learned, onClose, onPrev, onNext, onLearnNext, returnFocusRef }) {
  const { speak } = useSpeech();
  const [memoryMode, setMemoryMode] = useState(false);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const handlersRef = useRef({ onClose, onPrev, onNext });
  handlersRef.current = { onClose, onPrev, onNext };

  useEffect(() => {
    setMemoryMode(false);
  }, [current.k]);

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
      const tag = event.target?.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag)) return;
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
    // The dialog owns a single trap for its lifetime; navigation handlers stay
    // current through handlersRef and the active kanji is not a dependency.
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
        aria-labelledby="kanji-dialog-title"
        aria-describedby="kanji-dialog-description"
        className="flex h-[100dvh] w-full max-w-5xl flex-col overflow-hidden bg-[var(--surface)] sm:h-auto sm:max-h-[94dvh] sm:rounded-[22px] sm:border sm:border-[var(--line)] sm:shadow-dialog"
      >
        <div className="flex shrink-0 items-center gap-3 border-b border-[var(--line)] px-4 py-3 md:px-6">
          <span lang="ja" className="jp text-4xl font-extrabold text-accent md:text-5xl">{current.k}</span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 id="kanji-dialog-title" className="text-xl font-extrabold md:text-2xl">{current.bn}</h2>
              {learned && <span className="chip !px-2.5 !py-1 text-[10px] text-success"><CheckCircle2 size={12} /> শেখা হয়েছে</span>}
            </div>
            <p id="kanji-dialog-description" className="subtext text-[11px] md:text-xs">{level} ・ {index + 1}/{total} ・ {current.stroke}টি stroke ・ <span className="jp">かんじカード</span></p>
          </div>
          <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(current.k)} aria-label="কাঞ্জির উচ্চারণ শোনো"><Volume2 size={19} /></button>
          <button ref={closeRef} className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center" onClick={onClose} aria-label="বন্ধ করো"><X size={20} /></button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 md:px-6 md:py-5">
          <div className="neu-inset rounded-2xl p-4 text-sm leading-7">
            <b className="text-accent">💡 মনে রাখার কৌশল:</b> {memoryFor(current)}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">くんよみ ・ কুন-য়োমি</div>
              <div className="jp mt-1 text-sm font-bold wrap-anywhere">{current.kun.length ? current.kun.join('、') : '—'}</div>
            </div>
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">おんよみ ・ অন-য়োমি</div>
              <div className="jp mt-1 text-sm font-bold wrap-anywhere">{current.on.length ? current.on.join('、') : '—'}</div>
            </div>
          </div>

          <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
            <section className="neu-sm p-4">
              <div className="mb-3">
                <div className="jp text-xs font-bold text-accent">かきじゅん</div>
                <h3 className="text-lg font-extrabold">ধাপে ধাপে লেখার প্রক্রিয়া</h3>
              </div>
              <StrokePlayer char={current.k} data={KANJI_STROKES[current.k]} />
            </section>

            <section className="neu-sm p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="jp text-xs font-bold text-accent">れんしゅう</div>
                  <h3 className="text-lg font-extrabold">নিজে লেখো ・ かいてみよう</h3>
                </div>
                <NeuButton className="!px-3 !py-2 text-xs" onClick={() => setMemoryMode((value) => !value)}>
                  {memoryMode ? 'গাইড দেখাও' : 'না দেখে লেখো'}
                </NeuButton>
              </div>
              <p className="subtext mb-3 text-xs leading-5">গাইড দেখে লেখো, তারপর «না দেখে লেখো» চাপো — আঙুল বা মাউস দিয়ে ঘরের ভিতরে লেখো।</p>
              <DrawingCanvas key={`dialog-${current.k}-${memoryMode}`} guide={current.k} initialShowGuide={!memoryMode} />
            </section>
          </div>

          <section className="neu-sm mt-5 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="jp text-xs font-bold text-accent">たんご・れいぶん</div>
                <h3 className="text-lg font-extrabold">শব্দ ও উদাহরণ ・ このかんじをつかったことば</h3>
              </div>
              <span className="subtext text-[11px]">{examples.length}টি উদাহরণ</span>
            </div>
            <ExampleList examples={examples} level={level} />
          </section>
        </div>

        <div className="shrink-0 border-t border-[var(--line)] bg-[var(--surface)] px-4 py-3 safe-bottom md:px-6">
          <div className="grid grid-cols-2 items-center gap-2 sm:flex">
            <NeuButton onClick={onPrev} aria-label="আগের কাঞ্জি"><ChevronLeft size={17} /> আগের</NeuButton>
            <NeuButton onClick={onNext} aria-label="পরের কাঞ্জি">পরের <ChevronRight size={17} /></NeuButton>
            <NeuButton className="col-span-2 !bg-accent-fill !px-5 !text-white sm:col-span-1 sm:ml-auto" onClick={onLearnNext}>
              {learned ? <Check size={17} /> : <CheckCircle2 size={17} />} {learned ? 'পরের কাঞ্জি' : 'শিখে পরের কাঞ্জি'} <ChevronRight size={17} />
            </NeuButton>
          </div>
          <p className="subtext mt-2 text-center text-[10px]">কীবোর্ড: ← আগের ・ → পরের ・ Esc বন্ধ</p>
        </div>
      </section>
    </div>,
    document.body,
  );
}