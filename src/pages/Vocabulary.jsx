import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, Star, Volume2 } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { lessonKana, wordKana } from '../lib/japanese';
import { allWords, cn, wordKey } from '../lib/utils';

const data = { N5, N4 };
const ALL_WORDS = allWords(data);
const LEVEL_WORDS = {
  N5: N5.flatMap((lesson) => lesson.v.map((word) => ({ word, level: 'N5', lesson: lesson.n }))),
  N4: N4.flatMap((lesson) => lesson.v.map((word) => ({ word, level: 'N4', lesson: lesson.n }))),
};

function letterOf(item) {
  const letter = item.word[1].charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : '#';
}

export default function Vocabulary() {
  const { level: levelParam } = useParams();
  const navigate = useNavigate();
  const routeLevel = ['N5', 'N4'].includes(levelParam) ? levelParam : null;
  const { progress, setLevel: setGlobalLevel, toggleFav, toggleScript } = useProgress();
  const { speak } = useSpeech();
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [level, setLevel] = useState(routeLevel || progress.level || 'N5');
  const [lesson, setLesson] = useState('all');
  const [visibleCount, setVisibleCount] = useState(120);
  const [pendingLetter, setPendingLetter] = useState(null);
  const showRomaji = progress.script === 'romaji';

  useEffect(() => {
    if (!routeLevel) return;
    setLevel(routeLevel);
    setLesson('all');
    if (progress.level !== routeLevel) setGlobalLevel(routeLevel);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeLevel]);

  const sourceWords = level === 'all' ? ALL_WORDS : LEVEL_WORDS[level];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sourceWords.filter(({ word, level: lv, lesson: lessonNo }) => {
      if (lesson !== 'all' && lessonNo !== Number(lesson)) return false;
      if (favOnly && !progress.fav[wordKey(lv, word)]) return false;
      if (!q) return true;
      return `${word.join(' ')} ${wordKana(word)}`.toLowerCase().includes(q);
    });
  }, [sourceWords, query, favOnly, lesson, progress.fav]);

  useEffect(() => {
    setVisibleCount(120);
    setPendingLetter(null);
  }, [query, favOnly, level, lesson]);

  // Rendering all 2,692 cards at once is needlessly expensive on phones.
  // Keep the complete searchable dataset, but mount a small batch at a time.
  const visibleWords = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const groups = useMemo(() => {
    const map = {};
    visibleWords.forEach((item) => {
      const letter = letterOf(item);
      (map[letter] ||= []).push(item);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [visibleWords]);

  const letters = useMemo(() => {
    const set = new Set(filtered.map(letterOf));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [filtered]);

  useEffect(() => {
    if (!pendingLetter) return;
    const target = document.getElementById(`letter-${pendingLetter}`);
    if (!target) return;
    try { target.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* ignore */ }
    setPendingLetter(null);
  }, [pendingLetter, visibleCount]);

  const flowLevel = level === 'all' ? progress.level : level;

  const jumpToLetter = (letter) => {
    const existing = document.getElementById(`letter-${letter}`);
    if (existing) {
      try { existing.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch { /* ignore */ }
      return;
    }
    const index = filtered.findIndex((item) => letterOf(item) === letter);
    if (index < 0) return;
    setPendingLetter(letter);
    setVisibleCount((count) => Math.max(count, Math.min(filtered.length, index + 121)));
  };

  const chooseLevel = (nextLevel) => {
    setLevel(nextLevel);
    setLesson('all');
    if (nextLevel === 'all') navigate('/vocabulary');
    else {
      setGlobalLevel(nextLevel);
      navigate(`/vocabulary/${nextLevel}`);
    }
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        jp="たんご"
        bn={level === 'all' ? 'সব শব্দভান্ডার ・ たんごちょう' : `${level} শব্দের অর্থ ・ たんごちょう`}
        sub={level === 'all'
          ? `মোট ${ALL_WORDS.length.toLocaleString()}টি অনন্য শব্দ ・ けんさく / খোঁজো`
          : `${level}-এর ${LEVEL_WORDS[level].length.toLocaleString()}টি শব্দ ・ レッスンべつにまなぼう`}
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <NeuButton onClick={toggleScript}>{showRomaji ? 'あ かな' : 'Aa Romaji'}</NeuButton>
            {level !== 'all' && <NeuButton onClick={() => navigate(`/learn/${level}/1`)}>লেসন অনুযায়ী</NeuButton>}
          </div>
        )}
      />


      <NeuCard className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="neu-inset flex min-w-0 flex-1 basis-full items-center gap-2 rounded-2xl px-4 py-3 sm:basis-auto">
            <Search size={18} className="subtext shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="শব্দ, Romaji বা বাংলা অর্থ লেখো…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="neu-inset flex rounded-2xl p-1">
            {['N5', 'N4', 'all'].map((lv) => (
              <button key={lv} onClick={() => chooseLevel(lv)} className={cn('rounded-xl px-3.5 py-2 text-xs font-extrabold', level === lv ? 'neu-btn text-accent' : 'subtext')}>
                {lv === 'all' ? 'সব' : lv}
              </button>
            ))}
          </div>
          <NeuButton active={favOnly} onClick={() => setFavOnly((v) => !v)} className={favOnly ? 'text-accent' : ''}>
            <Star size={16} fill={favOnly ? 'currentColor' : 'none'} /> প্রিয়
          </NeuButton>
        </div>

        {level !== 'all' && (
          <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setLesson('all')} className={cn('neu-btn shrink-0 px-3.5 py-2 text-xs font-extrabold', lesson === 'all' && 'pressed text-accent')}>সব লেসন</button>
            {data[level].map((item) => (
              <button key={item.n} onClick={() => setLesson(String(item.n))} className={cn('neu-btn shrink-0 px-3.5 py-2 text-xs font-extrabold jp', Number(lesson) === item.n && 'pressed text-accent')}>
                {lessonKana(item.n)} <span className="subtext">({item.v.length})</span>
              </button>
            ))}
          </div>
        )}
      </NeuCard>

      {!query && !favOnly && letters.length > 1 && (
        <div className="neu-sm sticky top-[92px] z-30 flex flex-wrap gap-1.5 p-2 md:top-[104px]">
          {letters.map((letter) => (
            <button
              key={letter}
              onClick={() => jumpToLetter(letter)}
              className="neu-btn flex h-9 w-9 items-center justify-center text-xs font-extrabold"
            >
              {letter}
            </button>
          ))}
        </div>
      )}

      {groups.length === 0 && <NeuCard className="text-center subtext">কিছু পাওয়া যায়নি ・ みつかりません</NeuCard>}

      {groups.map(([letter, items]) => (
        <section key={letter} id={`letter-${letter}`} className="scroll-mt-40">
          <div className="mb-3 flex items-baseline gap-2">
            <h3 className="text-xl font-extrabold text-accent">{letter}</h3>
            <span className="subtext text-xs">{items.length} শব্দ</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {items.map(({ word, level: lv, lesson: lessonNo }, index) => {
              const key = wordKey(lv, word);
              const fav = Boolean(progress.fav[key]);
              return (
                <div key={`${lv}-${lessonNo}-${word[1]}-${index}`} className="neu-sm cv-auto flex items-center gap-3 p-3.5">
                  <button className="min-w-0 flex-1 text-left" onClick={() => speak(word[0])}>
                    <div className={cn('text-lg font-extrabold wrap-anywhere', showRomaji ? '' : 'jp')}>{showRomaji ? word[1] : <KanaText jp={word[0]} romaji={word[1]} />}</div>
                    <div className="subtext text-xs wrap-anywhere">{showRomaji ? <KanaText jp={word[0]} romaji={word[1]} /> : word[1]}</div>
                    <div className="mt-1 text-sm font-semibold text-success wrap-anywhere">{word[3]}</div>
                    <div className="subtext mt-0.5 text-[11px]">{lv} ・ {lessonKana(lessonNo)}</div>
                  </button>
                  <button onClick={() => toggleFav(key)} className={cn('shrink-0', fav ? 'text-accent' : 'subtext')} aria-label="প্রিয়">
                    <Star size={18} fill={fav ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => speak(word[0])} className="neu-btn flex h-10 w-10 shrink-0 items-center justify-center text-accent" aria-label="শোনো"><Volume2 size={17} /></button>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {visibleWords.length < filtered.length && (
        <NeuCard className="flex flex-col items-center gap-3 !p-5 text-center sm:flex-row sm:justify-between sm:text-left">
          <div>
            <div className="text-sm font-extrabold">আরও শব্দ দেখো ・ もっとみる</div>
            <div className="subtext mt-1 text-xs">{visibleWords.length.toLocaleString('bn-BD')} / {filtered.length.toLocaleString('bn-BD')}টি শব্দ দেখানো হচ্ছে</div>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <NeuButton onClick={() => setVisibleCount((count) => Math.min(filtered.length, count + 240))}>
              আরও {Math.min(240, filtered.length - visibleWords.length).toLocaleString('bn-BD')}টি
            </NeuButton>
            <NeuButton className="!bg-accent !text-white" onClick={() => setVisibleCount(filtered.length)}>সব দেখাও</NeuButton>
          </div>
        </NeuCard>
      )}

      <FlowNav level={flowLevel} current="vocabulary" />
    </div>
  );
}
