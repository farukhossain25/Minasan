import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, Headphones, Search, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { filterHiddenLesson } from '../lib/contentVisibility';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { lessonKana, wordKana } from '../lib/japanese';
import { cn, speakablePairs } from '../lib/utils';


export default function LevelWords() {
  const params = useParams();
  const { lessons: data, hiddenItems } = useContent();
  const navigate = useNavigate();
  const { progress, setLevel, toggleScript } = useProgress();
  const { speak, speakSeq } = useSpeech();
  const level = ['N5', 'N4'].includes(params.level) ? params.level : (progress.level || 'N5');
  const lessons = data[level];
  const requested = Number(params.lesson || 1);
  const lessonNo = Number.isInteger(requested) && requested >= 1 && requested <= 25 ? requested : 1;
  const rawLesson = lessons[lessonNo - 1];
  const lesson = useMemo(() => filterHiddenLesson(rawLesson, hiddenItems, level), [rawLesson, hiddenItems, level]);
  const showRomaji = progress.script === 'romaji';
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    if (!params.lesson || Number(params.lesson) !== lessonNo) {
      navigate(`/learn/${level}/${lessonNo}`, { replace: true });
    }
    setQuery('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, lessonNo]);

  const words = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return lesson.v;
    return lesson.v.filter((word) => `${word.join(' ')} ${wordKana(word)}`.toLowerCase().includes(q));
  }, [lesson, query]);

  const goLesson = (n) => {
    const next = Math.max(1, Math.min(25, n));
    navigate(`/learn/${level}/${next}`);
  };

  const changeLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/learn/${nextLevel}/1`);
  };

  const playLesson = () => {
    const items = [{ t: lessonKana(lesson.n), lang: 'ja', el: null }];
    lesson.v.forEach((word, index) => items.push(...speakablePairs(word[0], word[3], `w${index}`)));
    speakSeq(items);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'শব্দ', to: `/learn/${level}` }, { label: `${level} ・ ${lessonKana(lessonNo)}` }]} />
      <SectionTitle
        jp="たんご"
        bn={`${level} ・ লেসন অনুযায়ী শব্দ`}
        sub={`${level}-এর ${lessons.reduce((sum, item) => sum + item.v.length, 0).toLocaleString()}টি শব্দ — প্রতিটি শব্দ আগে ひらがな/カタカナ-তে, তারপর Rōmaji ও বাংলা অর্থ।`}
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <NeuButton onClick={toggleScript}>{showRomaji ? 'あ かな' : 'Aa Romaji'}</NeuButton>
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => changeLevel(lv)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />

      <NeuCard className="relative overflow-hidden !p-5 md:!p-7">
        <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-accent/10" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div className="neu-inset flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-[24px] text-accent">
            <span className="text-2xl font-extrabold">{level}</span>
            <span className="jp text-[10px] font-bold">{lessonKana(lesson.n)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-accent jp">{lessonKana(lesson.n)} ・ {level}</div>
            <h2 className="mt-1 text-2xl font-extrabold md:text-3xl"><KanaText jp={lesson.jp} romaji={lesson.jr} /></h2>
            <div className="romaji mt-1">{lesson.jr}</div>
            <p className="subtext mt-2 text-sm leading-6">{lesson.tb}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="chip">{lesson.v.length}টি শব্দ</span>
            <span className="chip">লেসন {lessonNo}/25</span>
            <span className="chip jp">かな → Romaji → বাংলা</span>
          </div>
        </div>
      </NeuCard>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <NeuCard className="!p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-extrabold">লেসন বাছো</h3>
            <span className="subtext text-xs">২৫টি লেসন</span>
          </div>
          <div className="no-scrollbar grid grid-cols-5 gap-2 lg:max-h-[720px] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1">
            {lessons.map((item) => (
              <button
                key={item.n}
                onClick={() => goLesson(item.n)}
                className={cn(
                  'min-h-[44px] rounded-2xl px-2 py-2.5 text-center text-xs font-extrabold transition lg:flex lg:items-center lg:gap-3 lg:px-3 lg:text-left',
                  item.n === lessonNo ? 'neu-inset text-accent' : 'neu-btn',
                )}
              >
                <span className="jp shrink-0">{lessonKana(item.n)}</span>
                <span className="hidden truncate lg:block"><KanaText jp={item.jp} romaji={item.jr} /></span>
              </button>
            ))}
          </div>
        </NeuCard>

        <NeuCard className="!p-5 md:!p-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div>
              <div className="text-xs font-extrabold text-accent jp">{lessonKana(lesson.n)} ・ {level}</div>
              <h3 className="mt-1 text-xl font-extrabold">শব্দ ও বাংলা অর্থ</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <NeuButton onClick={() => navigate(`/vocabulary/${level}`)}><Search size={16} /> সব শব্দে খোঁজো</NeuButton>
              <NeuButton className="!bg-accent-fill !text-white" onClick={playLesson}><Headphones size={16} /> সব শোনো</NeuButton>
            </div>
          </div>

          <div className="neu-inset mt-4 flex items-center gap-2 rounded-2xl px-4 py-1">
            <Search size={17} className="subtext shrink-0" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="এই লেসনের শব্দ, かな, Romaji বা বাংলা অর্থ…"
              aria-label="এই লেসনের শব্দ খুঁজুন"
              autoComplete="off"
              className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>

          <div className="mt-4 space-y-3">
            {words.map((word, index) => (
              <article key={`${word[1]}-${index}`} data-seq={`w${index}`} className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-accent/35">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-xs font-extrabold text-[var(--accent-strong)]">{index + 1}</span>
                <button className="min-w-0 flex-1 text-left" onClick={() => speak(word[0])}>
                  <span className="jp block text-xl font-extrabold leading-8 jp-natural"><KanaText jp={word[0]} romaji={word[1]} /></span>
                  {showRomaji ? (
                    <span className="romaji mt-1 block">{word[1]}</span>
                  ) : (
                    <span className="jp subtext mt-1 block text-xs">{word[0]}</span>
                  )}
                  <span className="mt-1.5 block text-sm font-semibold leading-6 text-success wrap-anywhere">{word[3]}</span>
                </button>
                <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(word[0])} aria-label="শোনো">
                  <Volume2 size={17} />
                </button>
              </article>
            ))}
            {words.length === 0 && <p className="subtext py-8 text-center text-sm">কিছু পাওয়া যায়নি ・ みつかりません</p>}
          </div>

          <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-[var(--line)] pt-5">
            <NeuButton onClick={() => goLesson(lessonNo - 1)} disabled={lessonNo <= 1}><ChevronLeft size={17} /> আগের লেসন</NeuButton>
            <NeuButton onClick={() => navigate(`/textbook/${level}/${lessonNo}`)}><BookOpen size={16} /> この レッスンの ほん</NeuButton>
            <NeuButton onClick={() => goLesson(lessonNo + 1)} disabled={lessonNo >= 25}>পরের লেসন <ChevronRight size={17} /></NeuButton>
          </div>
        </NeuCard>
      </div>

      <FlowNav level={level} current="vocabulary" />
    </div>
  );
}
