import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, RotateCcw, Shuffle, Volume2 } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { NeuButton, NeuCard, ProgressBar, SectionTitle } from '../components/ui';
import { lessonKana } from '../lib/japanese';
import { cn, lessonList, wordKey } from '../lib/utils';

const data = { N5, N4 };

export default function Flashcards() {
  const { progress, setLevel, setKnown } = useProgress();
  const { speak } = useSpeech();
  const level = progress.level;
  const lessons = lessonList(data, level);
  const [lessonNo, setLessonNo] = useState(0);
  const [deck, setDeck] = useState([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnownCount] = useState(0);
  const [again, setAgain] = useState(0);

  const build = (shuffle = false, selected = lessonNo) => {
    let words = [];
    if (Number(selected) === 0) lessons.forEach((l) => { words = words.concat(l.v); });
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

  const mark = (isKnown) => {
    if (!current) return;
    const key = wordKey(level, current);
    if (isKnown) {
      setKnown(key, true);
      setKnownCount((n) => n + 1);
    } else {
      setKnown(key, false);
      setAgain((n) => n + 1);
    }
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
      <SectionTitle
        jp="カード"
        bn="ফ্ল্যাশকার্ড ・ たんごカード"
        sub="কার্ড উল্টে অর্থ দেখো, তারপর ‘পারি’ বা ‘আবার’ চাপো"
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => { setLevel(lv); setDeck([]); }} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />

      <NeuCard className="flex flex-wrap items-center gap-3 !p-4">
        <select
          value={lessonNo}
          onChange={(e) => { setLessonNo(Number(e.target.value)); setDeck([]); }}
          className="neu-btn min-w-0 flex-1 bg-transparent px-4 py-3 text-sm font-semibold outline-none"
        >
          <option value={0}>সব শব্দ ({level}) ・ ぜんぶ</option>
          {lessons.map((l) => <option key={l.n} value={l.n}>{lessonKana(l.n)} ・ {l.jp} ({l.v.length})</option>)}
        </select>
        <NeuButton onClick={() => build(false)}>デッキをつくる ・ বানাও</NeuButton>
        <NeuButton onClick={() => build(true)}><Shuffle size={16} /> এলোমেলো</NeuButton>
      </NeuCard>

      {!deck.length && <NeuCard className="text-center subtext">লেসন বেছে «বানাও» চাপো ・ デッキをつくってください</NeuCard>}

      {current && (
        <div className="mx-auto max-w-xl">
          <ProgressBar value={(idx / deck.length) * 100} />
          <div className="subtext mt-2 text-center text-xs">কার্ড {idx + 1} / {deck.length} ・ ✅ পারি: {known} ・ 🔁 আবার: {again}</div>
          <button
            onClick={() => { setFlipped((f) => !f); if (!flipped) speak(current[0]); }}
            className="neu mt-4 flex min-h-[320px] w-full flex-col items-center justify-center gap-4 p-8 text-center"
          >
            {!flipped ? (
              <>
                <span className={cn('text-4xl font-extrabold wrap-anywhere', showRomaji ? '' : 'jp')}>{showRomaji ? current[1] : <KanaText jp={current[0]} romaji={current[1]} />}</span>
                <span className="subtext text-sm">{showRomaji ? <KanaText jp={current[0]} romaji={current[1]} /> : current[1]} ・ চাপ = উল্টাও 🔄</span>
              </>
            ) : (
              <>
                <span className="romaji text-xl">{current[1]}</span>
                <span className="text-2xl font-extrabold"><KanaText jp={current[0]} romaji={current[1]} /></span>
                <span className="text-lg font-bold text-success">{current[3]}</span>
                <span className="neu-btn flex h-11 w-11 items-center justify-center text-accent" onClick={(e) => { e.stopPropagation(); speak(current[0]); }}><Volume2 size={19} /></span>
              </>
            )}
          </button>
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
