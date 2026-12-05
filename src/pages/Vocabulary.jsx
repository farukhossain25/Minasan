import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search, Star, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { lessonKana, wordKana } from '../lib/japanese';
import { visibleLessons } from '../lib/contentVisibility';
import { allWords, cn, hasWordMark, legacyWordKey, wordKey } from '../lib/utils';


// Pre-compute the searchable reading once per record. This avoids running
// Rōmaji→kana alignment thousands of times on every keystroke.
function indexWord({ word, level, lesson }) {
  return {
    word,
    level,
    lesson,
    favKey: wordKey(level, word),
    legacyFavKey: legacyWordKey(level, word),
    search: `${word.join(' ')} ${wordKana(word)}`.toLowerCase(),
  };
}


function letterOf(item) {
  const letter = item.word[1].charAt(0).toUpperCase();
  return /[A-Z]/.test(letter) ? letter : '#';
}

export default function Vocabulary() {
  const { level: levelParam } = useParams();
  const { lessons: data, hiddenItems } = useContent();
  const visibleData = useMemo(() => visibleLessons(data, hiddenItems), [data, hiddenItems]);
  const ALL_WORDS = useMemo(() => allWords(visibleData).map(indexWord), [visibleData]);
  const LEVEL_WORDS = useMemo(() => ({
    N5: (visibleData.N5 || []).flatMap((lesson) => lesson.v.map((word) => indexWord({ word, level: 'N5', lesson: lesson.n }))),
    N4: (visibleData.N4 || []).flatMap((lesson) => lesson.v.map((word) => indexWord({ word, level: 'N4', lesson: lesson.n }))),
  }), [visibleData]);
  const navigate = useNavigate();
  const routeLevel = ['N5', 'N4'].includes(levelParam) ? levelParam : null;
  const { progress, setLevel: setGlobalLevel, toggleFav, toggleScript } = useProgress();
  const { speak } = useSpeech();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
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
    const q = deferredQuery.trim().toLowerCase();
    return sourceWords.filter((item) => {
      if (lesson !== 'all' && item.lesson !== Number(lesson)) return false;
      if (favOnly && !hasWordMark(progress.fav, item.level, item.word)) return false;
      if (!q) return true;
      return item.search.includes(q);
    });
  }, [sourceWords, deferredQuery, favOnly, lesson, progress.fav]);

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
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: level === 'all' ? 'সব শব্দ' : `${level} শব্দ` }]} />
      <SectionTitle
        jp="たんご"
        bn={level === 'all' ? 'সব শব্দভান্ডার ・ たんごちょう' : `${level} শব্দের অর্থ ・ たんごちょう`}
        sub={level === 'all'
          ? `মোট ${ALL_WORDS.length.toLocaleString()}টি শব্দ ・ けんさく / খোঁজো`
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
          <div className="neu-inset flex min-w-0 flex-1 basis-full items-center gap-2 rounded-2xl px-4 py-1 sm:basis-auto">
            <Search size={18} className="subtext shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="শব্দ, Romaji বা বাংলা অর্থ লেখো…"
              aria-label="শব্দভান্ডারে খোঁজো"
              autoComplete="off"
              className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="neu-inset flex rounded-2xl p-1">
            {['N5', 'N4', 'all'].map((lv) => (
              <button key={lv} onClick={() => chooseLevel(lv)} className={cn('rounded-xl px-3.5 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>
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
            {visibleData[level].map((item) => (
              <button key={item.n} onClick={() => setLesson(String(item.n))} className={cn('neu-btn shrink-0 px-3.5 py-2 text-xs font-extrabold jp', Number(lesson) === item.n && 'pressed text-accent')}>
                {lessonKana(item.n)} <span className="subtext">({item.v.length})</span>
              </button>
            ))}
          </div>
        )}
      </NeuCard>

      {!query && !favOnly && letters.length > 1 && (
        <div className="sticky top-[76px] z-30 flex flex-wrap gap-1.5 rounded-[15px] border border-[var(--line)] bg-[var(--surface)] p-2 shadow-sm md:top-[84px]">
          {letters.map((letter) => (
            <button
              key={letter}
              onClick={() => jumpToLetter(letter)}
              className="neu-btn flex h-11 w-11 items-center justify-center text-xs font-extrabold"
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
            <h2 className="text-xl font-extrabold text-accent">{letter}</h2>
            <span className="subtext text-xs">{items.length} শব্দ</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {items.map(({ word, level: lv, lesson: lessonNo, favKey, legacyFavKey }, index) => {
              const key = favKey;
              const fav = hasWordMark(progress.fav, lv, word);
              return (
                <article key={`${lv}-${lessonNo}-${word[1]}-${index}`} className="cv-auto rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-accent/35 hover:shadow-sm">
                  <div className="flex items-start gap-3">
                    <button className="min-w-0 flex-1 text-left" onClick={() => speak(word[0])}>
                      <span className="jp block text-xl font-extrabold leading-8 jp-natural"><KanaText jp={word[0]} romaji={word[1]} /></span>
                      {showRomaji ? (
                        <span className="romaji mt-1 block">{word[1]}</span>
                      ) : (
                        <span className="jp subtext mt-1 block text-xs">{word[0]}</span>
                      )}
                      <span className="mt-2 block text-sm font-semibold leading-6 text-success wrap-anywhere">{word[3]}</span>
                    </button>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button onClick={() => toggleFav(key, legacyFavKey)} className={cn('flex h-11 w-11 items-center justify-center rounded-xl transition hover:bg-accent/10', fav ? 'text-accent' : 'subtext')} aria-label={fav ? 'প্রিয় থেকে সরাও' : 'প্রিয়তে যোগ করো'} aria-pressed={fav}>
                        <Star size={18} fill={fav ? 'currentColor' : 'none'} />
                      </button>
                      <button onClick={() => speak(word[0])} className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" aria-label="শোনো"><Volume2 size={17} /></button>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] pt-2.5">
                    <span className="badge badge-accent !min-h-[23px] !px-2 !py-0 text-[9px]">{lv}</span>
                    <span className="badge !min-h-[23px] !px-2 !py-0 text-[9px] jp">{lessonKana(lessonNo)}か</span>
                  </div>
                </article>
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
            <NeuButton className="!bg-accent-fill !text-white" onClick={() => setVisibleCount(filtered.length)}>সব দেখাও</NeuButton>
          </div>
        </NeuCard>
      )}

      <FlowNav level={flowLevel} current="vocabulary" />
    </div>
  );
}
