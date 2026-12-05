import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw, Shuffle, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, ProgressBar, SectionTitle } from '../components/ui';
import { lessonKana } from '../lib/japanese';
import { visibleLessons } from '../lib/contentVisibility';
import { cn, legacyWordKey, lessonList, wordKey } from '../lib/utils';


export default function Flashcards() {
  const { progress, setLevel, setKnown } = useProgress();
  const { lessons: data, hiddenItems } = useContent();
  const visibleData = useMemo(() => visibleLessons(data, hiddenItems), [data, hiddenItems]);
  const { speak } = useSpeech();
  const level = progress.level;
  const lessons = useMemo(() => lessonList(visibleData, level), [visibleData, level]);
  const [lessonNo, setLessonNo] = useState(0);
  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnownCount] = useState(0);
  const [again, setAgain] = useState(0);

  const build = (shuffle = false, selected = lessonNo) => {
    let words = [];
    if (Number(selected) === 0) lessons.forEach((lesson) => { words = words.concat(lesson.v); });
    else words = [...lessons[Number(selected) - 1].v];
    if (shuffle) {
      for (let i = words.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [words[i], words[j]] = [words[j], words[i]];
      }
    }
    setDeck(words);
    setIdx(0);
    setFlipped(false);
    setKnownCount(0);
    setAgain(0);
  };

  const current = deck[idx];
  const showRomaji = progress.script === 'romaji';
  const deckName = useMemo(() => (Number(lessonNo) === 0 ? `সব ${level} শব্দ` : lessonKana(Number(lessonNo))), [lessonNo, level]);

  const mark = (isKnown) => {
    if (!current) return;
    const key = wordKey(level, current);
    setKnown(key, isKnown, legacyWordKey(level, current));
    if (isKnown) setKnownCount((n) => n + 1);
    else setAgain((n) => n + 1);
    setIdx((i) => (i + 1) % deck.length);
    setFlipped(false);
  };

  const go = (delta) => {
    if (!deck.length) return;
    setIdx((i) => (i + delta + deck.length) % deck.length);
    setFlipped(false);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'ফ্ল্যাশকার্ড' }]} />
      <SectionTitle
        jp="カード"
        bn="ফ্ল্যাশকার্ড ・ たんごカード"
        sub="কার্ডে চাপ দিয়ে অর্থ দেখো, তারপর ‘পারি’ বা ‘আবার’ বেছে নাও।"
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => { setLevel(lv); setDeck([]); }} className={cn('min-h-[44px] min-w-[44px] rounded-xl px-4 text-xs font-extrabold', level === lv ? 'bg-[var(--surface)] text-accent shadow-sm' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />

      <NeuCard className="flex flex-wrap items-center gap-3 !p-4">
        <label className="sr-only" htmlFor="flashcard-lesson">ফ্ল্যাশকার্ডের লেসন</label>
        <select
          id="flashcard-lesson"
          value={lessonNo}
          onChange={(e) => { setLessonNo(Number(e.target.value)); setDeck([]); }}
          className="neu-btn min-h-[44px] w-full min-w-0 bg-[var(--surface)] px-4 py-3 text-sm font-semibold outline-none sm:w-auto sm:min-w-[240px] sm:flex-1"
        >
          <option value={0}>সব শব্দ ({level}) ・ ぜんぶ</option>
          {lessons.map((lesson) => <option key={lesson.n} value={lesson.n}>{lessonKana(lesson.n)} ・ {lesson.jp} ({lesson.v.length})</option>)}
        </select>
        <NeuButton onClick={() => build(false)}>デッキをつくる ・ বানাও</NeuButton>
        <NeuButton onClick={() => build(true)}><Shuffle size={16} /> এলোমেলো</NeuButton>
      </NeuCard>

      {!deck.length && <NeuCard className="py-10 text-center subtext">লেসন বেছে «বানাও» চাপো ・ デッキをつくってください</NeuCard>}

      {current && (
        <div className="mx-auto max-w-xl">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs font-bold">
            <span className="subtext">{deckName}</span>
            <span className="text-accent">কার্ড {idx + 1} / {deck.length}</span>
          </div>
          <ProgressBar value={((idx + 1) / deck.length) * 100} label="ফ্ল্যাশকার্ড অগ্রগতি" />
          <div className="subtext mt-2 flex justify-between text-[11px]"><span>✅ পারি: {known}</span><span>🔁 আবার: {again}</span></div>

          <div className="mt-4 flex justify-end">
            <NeuButton className="!px-3" onClick={() => speak(current[0])} aria-label="বর্তমান শব্দের উচ্চারণ"><Volume2 size={17} /> শোনো</NeuButton>
          </div>

          <div className="flashcard-scene mt-2">
            <button
              type="button"
              onClick={() => setFlipped((value) => !value)}
              aria-pressed={flipped}
              aria-label={flipped ? 'উত্তর দেখা যাচ্ছে। আবার জাপানি দেখতে চাপুন।' : 'কার্ড উল্টে বাংলা অর্থ দেখুন'}
              className={cn('flashcard h-[330px] w-full rounded-[22px] border border-[var(--line)] bg-[var(--surface)] shadow-sm', flipped && 'is-flipped')}
            >
              <span className="flashcard__face p-7 text-center" aria-hidden={flipped}>
                <span className="badge badge-accent mb-5">ট্যাপ করো ・ タップ</span>
                <span className={cn('text-4xl font-extrabold leading-relaxed wrap-anywhere', showRomaji ? '' : 'jp')}>{showRomaji ? current[1] : <KanaText jp={current[0]} romaji={current[1]} />}</span>
                <span className="jp subtext mt-3 text-base">{showRomaji ? <KanaText jp={current[0]} romaji={current[1]} /> : current[1]}</span>
                <span className="subtext mt-6 text-xs">চাপ = অর্থ দেখো 🔄</span>
              </span>
              <span className="flashcard__face flashcard__back p-7 text-center" aria-hidden={!flipped}>
                <span className="badge badge-success mb-4">いみ ・ অর্থ</span>
                <span className="romaji text-lg">{current[1]}</span>
                <span className="jp mt-2 text-2xl font-extrabold"><KanaText jp={current[0]} romaji={current[1]} /></span>
                <span className="mt-3 text-xl font-extrabold leading-8 text-success wrap-anywhere">{current[3]}</span>
                <span className="subtext mt-5 text-xs">চাপ = জাপানি দেখো 🔄</span>
              </span>
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <NeuButton onClick={() => mark(false)}><RotateCcw size={17} /> আবার</NeuButton>
            <NeuButton className="!text-success" onClick={() => mark(true)}><Check size={17} /> পারি</NeuButton>
          </div>
          <div className="mt-3 flex justify-between gap-3">
            <NeuButton onClick={() => go(-1)}><ChevronLeft size={17} /> আগের</NeuButton>
            <NeuButton onClick={() => go(1)}>পরের <ChevronRight size={17} /></NeuButton>
          </div>
        </div>
      )}
    </div>
  );
}
