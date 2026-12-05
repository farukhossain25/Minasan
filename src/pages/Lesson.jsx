import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, ChevronLeft, ChevronRight, Headphones, Star, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { filterHiddenLesson } from '../lib/contentVisibility';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard } from '../components/ui';
import { lessonKana } from '../lib/japanese';
import { cn, hasWordMark, legacyWordKey, lessonFor, speakablePairs, wordKey } from '../lib/utils';

const TABS = [
  { id: 'vocab', jp: 'たんご', bn: 'শব্দ' },
  { id: 'patterns', jp: 'ぶんけい・れいぶん', bn: 'প্যাটার্ন' },
  { id: 'dialogue', jp: 'かいわ', bn: 'কথা' },
  { id: 'grammar', jp: 'ぶんぽう', bn: 'ব্যাকরণ' },
  { id: 'quiz', jp: 'れんしゅう', bn: 'কুইজ' },
];

function focusItem(item) {
  if (!item?.el) return;
  document.querySelectorAll('.reading').forEach((el) => el.classList.remove('reading'));
  const el = document.querySelector(`[data-seq="${item.el}"]`);
  if (el) {
    el.classList.add('reading');
    try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* ignore */ }
  }
}

export default function Lesson() {
  const { level = 'N5', n = '1' } = useParams();
  const { lessons: data, hiddenItems } = useContent();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawLesson = lessonFor(data, level, n);
  const lesson = useMemo(() => filterHiddenLesson(rawLesson, hiddenItems, level), [rawLesson, hiddenItems, level]);
  const { progress, setLevel, markVisited, touchStreak, toggleFav, saveQuiz } = useProgress();
  const { speak, speakSeq, stop } = useSpeech();
  const [tab, setTab] = useState('vocab');
  const [score, setScore] = useState({});
  const [picks, setPicks] = useState({});

  useEffect(() => {
    if (!lesson) return;
    if (progress.level !== level) setLevel(level);
    markVisited(level, lesson.n);
    touchStreak();
    setScore(progress.quiz?.[level]?.[lesson.n] || {});
    setPicks(progress.picks?.[level]?.[lesson.n] || {});
    const requestedTab = searchParams.get('tab');
    setTab(TABS.some((item) => item.id === requestedTab) ? requestedTab : 'vocab');
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, n, searchParams]);

  const itemsFor = useMemo(() => ({
    vocab: () => lesson.v.flatMap((w, i) => speakablePairs(w[0], w[3], `v${i}`)),
    patterns: () => [
      ...lesson.g.flatMap((g, i) => speakablePairs(g[0], g[3], `p${i}`)),
      ...lesson.s.flatMap((s, i) => speakablePairs(s[0], s[2], `e${i}`)),
    ],
    dialogue: () => lesson.d.flatMap((d, i) => speakablePairs(d[0], d[2], `d${i}`)),
  }), [lesson]);

  const autoReadLesson = () => {
    const items = [{ t: lesson.jp, lang: 'ja', el: null, tab: 'vocab' }];
    lesson.v.forEach((w, i) => items.push(...speakablePairs(w[0], w[3], `v${i}`, { tab: 'vocab' })));
    lesson.g.forEach((g, i) => items.push(...speakablePairs(g[0], g[1], `p${i}`, { tab: 'patterns' })));
    lesson.s.forEach((s, i) => items.push(...speakablePairs(s[0], s[2], `e${i}`, { tab: 'patterns' })));
    lesson.d.forEach((d, i) => items.push(...speakablePairs(d[0], d[2], `d${i}`, { tab: 'dialogue' })));
    speakSeq(items, (item) => {
      if (item.tab) setTab(item.tab);
      setTimeout(() => focusItem(item), 80);
    });
  };

  useEffect(() => {
    if (progress.autoRead && lesson) {
      const timer = setTimeout(autoReadLesson, 600);
      return () => clearTimeout(timer);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, n, progress.autoRead]);

  if (!lesson) {
    return <NeuCard className="text-center">この かは ありません ・ এই লেসনটি নেই। <NeuButton className="ml-3" onClick={() => navigate('/')}>হোম</NeuButton></NeuCard>;
  }

  const showRomaji = progress.script === 'romaji';
  const answeredCount = Object.keys(score).length;
  const rightCount = Object.values(score).filter(Boolean).length;

  const answer = (qi, oi) => {
    if (score[qi] !== undefined) return;
    const nextScore = { ...score, [qi]: oi === lesson.q[qi][2] };
    const nextPicks = { ...picks, [qi]: oi };
    setScore(nextScore);
    setPicks(nextPicks);
    saveQuiz(level, lesson.n, nextScore, nextPicks);
    const correctWord = lesson.q[qi][1][lesson.q[qi][2]];
    if (/[぀-ヿ一-龯]/.test(correctWord)) speak(correctWord);
  };

  const retry = () => {
    setScore({});
    setPicks({});
    saveQuiz(level, lesson.n, {}, {});
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'লেসন', to: `/learn/${level}` }, { label: `${level} ・ ${lessonKana(lesson.n)}` }]} />
      <div className="flex items-center gap-3">
        <NeuButton className="!px-3" onClick={() => navigate('/')}><ArrowLeft size={17} /> সব লেসন</NeuButton>
        <span className="subtext text-sm jp">{level} ・ {lessonKana(lesson.n)}</span>
      </div>

      <NeuCard className="!p-6 md:!p-8">
        <div className="flex flex-wrap items-start gap-4">
          <div className="neu-inset flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-[24px] text-accent">
            <span className="jp text-2xl font-extrabold">{lessonKana(lesson.n)}</span>
            <span className="text-[10px] font-bold jp">{level}</span>
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold md:text-3xl"><KanaText jp={lesson.jp} romaji={lesson.jr} /></h1>
            <div className="romaji mt-1">{lesson.jr}</div>
            <p className="subtext mt-2 text-sm leading-6">{lesson.tb}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <span className="chip">たんご {lesson.v.length}টি শব্দ</span>
          <span className="chip">ぶんぽう {lesson.g.length}টি</span>
          <span className="chip">かいわ {lesson.d.length} লাইন</span>
          <span className="chip">れんしゅう {lesson.q.length}টি প্রশ্ন</span>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <NeuButton className="!bg-accent-fill !text-white" onClick={autoReadLesson}><Headphones size={17} /> পুরো লেসন অটো-রিডিং</NeuButton>
          <KanjiToggle />
          <NeuButton onClick={() => navigate(`/textbook/${level}/${lesson.n}`)}><BookOpen size={17} /> きょうかしょ পাতা</NeuButton>
          <NeuButton onClick={() => navigate(`/conversation/${level}`)}><Headphones size={17} /> কথোপকথনের বই</NeuButton>
        </div>
      </NeuCard>

      <div className="sticky top-[76px] z-30 flex gap-1 overflow-x-auto rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-1.5 shadow-sm no-scrollbar md:top-[84px]">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => { stop(); setTab(t.id); }}
            className={cn('min-h-[44px] min-w-fit flex-1 rounded-2xl px-3 py-2 text-center transition', tab === t.id ? 'neu-btn text-accent' : 'subtext')}
          >
            <span className="jp block text-[11px] font-bold">{t.jp}</span>
            <span className="block text-xs font-semibold">{t.bn}</span>
          </button>
        ))}
      </div>

      {tab === 'vocab' && (
        <NeuCard>
          <p className="subtext mb-4 text-sm">শব্দে চাপ = উচ্চারণ ・ ☆ = প্রিয় ・ মোট <b>{lesson.v.length}টি শব্দ</b> — এই লেসনের সম্পূর্ণ たんご।</p>
          <div className="grid gap-3 md:grid-cols-2">
            {lesson.v.map((w, i) => {
              const key = wordKey(level, w);
              const legacyKey = legacyWordKey(level, w);
              const fav = hasWordMark(progress.fav, level, w);
              return (
                <article key={`${w[1]}-${i}`} data-seq={`v${i}`} className="flex items-center gap-3 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-4 transition hover:border-accent/35">
                  <button className="min-w-0 flex-1 text-left" onClick={() => speak(w[0])}>
                    <span className="jp block text-xl font-extrabold leading-8 jp-natural"><KanaText jp={w[0]} romaji={w[1]} /></span>
                    {showRomaji ? (
                      <span className="romaji mt-1 block">{w[1]}</span>
                    ) : (
                      <span className="jp subtext mt-1 block text-xs">{w[0]}</span>
                    )}
                    <span className="mt-1.5 block text-sm font-semibold leading-6 text-success wrap-anywhere">{w[3]}</span>
                  </button>
                  <button onClick={() => toggleFav(key, legacyKey)} className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition hover:bg-accent/10', fav ? 'text-accent' : 'subtext')} aria-label={fav ? 'প্রিয় থেকে সরাও' : 'প্রিয়তে যোগ করো'} aria-pressed={fav}>
                    <Star size={19} fill={fav ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => speak(w[0])} className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" aria-label="শোনো">
                    <Volume2 size={17} />
                  </button>
                </article>
              );
            })}
          </div>
          <NeuButton className="mt-5 w-full !bg-accent-fill !text-white" onClick={() => speakSeq(itemsFor.vocab())}>
            <Headphones size={17} /> সব শব্দ + সরাসরি বাংলা অর্থ অটো-রিডিং (watashi = আমি)
          </NeuButton>
        </NeuCard>
      )}

      {tab === 'patterns' && (
        <NeuCard className="space-y-5">
          <div>
            <h3 className="jp text-lg font-extrabold">ぶんけい ・ বাক্যের ধরন</h3>
            <div className="mt-3 space-y-3">
              {lesson.g.map((g, i) => (
                <div key={i} data-seq={`p${i}`} className="neu-sm p-4">
                  <div className="font-bold">{i + 1}. <KanaText jp={g[0]} romaji={g[4]} /></div>
                  <div className="romaji mt-1">{g[4]}</div>
                  <p className="subtext mt-2 text-sm leading-6">{g[3]}</p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="jp text-lg font-extrabold">れいぶん ・ উদাহরণ</h3>
            <div className="mt-3 space-y-3">
              {lesson.s.map((s, i) => (
                <div key={i} data-seq={`e${i}`} className="neu-sm flex items-start gap-3 p-4">
                  <div className="min-w-0 flex-1">
                    <div className="font-bold wrap-anywhere"><KanaText jp={s[0]} romaji={s[3]} /></div>
                    <div className="romaji mt-1">{s[3]}</div>
                    <p className="mt-1 text-sm wrap-anywhere">{s[2]}</p>
                  </div>
                  <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(s[0])} aria-label="শোনো"><Volume2 size={17} /></button>
                </div>
              ))}
            </div>
          </div>
          <NeuButton className="w-full" onClick={() => speakSeq(itemsFor.patterns())}><Headphones size={17} /> ぶんけい・れいぶん অটো-রিডিং (বাংলা অর্থসহ)</NeuButton>
        </NeuCard>
      )}

      {tab === 'dialogue' && (
        <NeuCard>
          <h3 className="jp text-lg font-extrabold">かいわ ・ কথোপকথন</h3>
          <p className="subtext mt-1 text-sm">A/B — দুজনের কথোপকথন। লাইনে চাপ = শোনা ・ Romaji পড়ে পড়ে বলো।</p>
          <div className="mt-4 space-y-3">
            {lesson.d.map((d, i) => (
              <div key={i} data-seq={`d${i}`} className="neu-sm flex items-start gap-3 p-4">
                <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white', i % 2 === 0 ? 'bg-accent-fill' : 'bg-success-fill')}>{i % 2 === 0 ? 'A' : 'B'}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-bold wrap-anywhere"><KanaText jp={d[0]} romaji={d[1]} /></div>
                  <div className="romaji mt-1">{d[1]}</div>
                  <p className="mt-1 text-sm wrap-anywhere">{d[2]}</p>
                </div>
                <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(d[0])} aria-label="শোনো"><Volume2 size={17} /></button>
              </div>
            ))}
          </div>
          <div className="mt-5 grid gap-2 sm:grid-cols-2">
            <NeuButton className="w-full" onClick={() => speakSeq(itemsFor.dialogue())}><Headphones size={17} /> かいわ অটো-রিডিং (বাংলা অর্থসহ)</NeuButton>
            <NeuButton className="w-full" onClick={() => navigate(`/conversation/${level}`)}>কথোপকথনের বইয়ে শোনো</NeuButton>
          </div>
        </NeuCard>
      )}

      {tab === 'grammar' && (
        <div className="space-y-4">
          {lesson.g.map((g, i) => (
            <NeuCard key={i}>
              <div className="text-lg font-extrabold"><KanaText jp={g[0]} romaji={g[4]} /></div>
              <div className="romaji mt-1">{g[4]}</div>
              <div className="neu-inset mt-3 rounded-2xl p-4 text-sm leading-7">💡 <b>সহজ করে বুঝো:</b> {g[1]}</div>
              <div className="neu-sm mt-3 p-4">
                <button className="flex min-h-[44px] items-center text-left font-bold wrap-anywhere" onClick={() => speak(g[2])}>▶ 🔊 <KanaText jp={g[2]} romaji={g[5]} /></button>
                <div className="romaji mt-1">{g[5]}</div>
                <p className="subtext mt-1 text-sm">{g[3]}</p>
              </div>
            </NeuCard>
          ))}
        </div>
      )}

      {tab === 'quiz' && (
        <NeuCard>
          <div className="neu-inset mb-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl p-4">
            <div className="font-extrabold">🏆 স্কোর: {rightCount} / {lesson.q.length}</div>
            <div className="subtext text-sm">{answeredCount === lesson.q.length ? (rightCount === lesson.q.length ? '🎉 পারফেক্ট!' : 'শেষ হয়েছে') : `${answeredCount}/${lesson.q.length} উত্তর`}</div>
          </div>
          <div className="space-y-4">
            {lesson.q.map((q, qi) => {
              const answered = score[qi] !== undefined;
              const picked = picks[qi];
              return (
                <div key={qi} className="neu-sm p-4">
                  <h2 className="font-bold">Q{qi + 1}. {q[0]}</h2>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    {q[1].map((opt, oi) => {
                      const correct = oi === q[2];
                      const isPicked = oi === picked;
                      return (
                        <button
                          key={oi}
                          disabled={answered}
                          onClick={() => answer(qi, oi)}
                          className={cn(
                            'rounded-2xl px-4 py-3 text-left text-sm font-semibold transition',
                            !answered && 'neu-btn',
                            answered && correct && 'bg-success/20 text-success ring-2 ring-success',
                            answered && isPicked && !correct && 'bg-accent/15 text-accent ring-2 ring-accent',
                            answered && !correct && !isPicked && 'neu-inset subtext',
                          )}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered && (
                    <div className="neu-inset mt-3 rounded-2xl p-3 text-sm leading-6">
                      ✅ সঠিক উত্তর: <b>{q[1][q[2]]}</b><br />{q[3]}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {answeredCount === lesson.q.length && <NeuButton className="mt-5 w-full" onClick={retry}>🔁 এই লেসনের কুইজ আবার দাও</NeuButton>}
        </NeuCard>
      )}

      <div className="flex flex-wrap justify-between gap-3">
        {lesson.n > 1 ? <NeuButton onClick={() => navigate(`/lesson/${level}/${lesson.n - 1}`)}><ChevronLeft size={17} /> {lessonKana(lesson.n - 1)}</NeuButton> : <span />}
        {lesson.n < 25 && <NeuButton onClick={() => navigate(`/lesson/${level}/${lesson.n + 1}`)}>{lessonKana(lesson.n + 1)} <ChevronRight size={17} /></NeuButton>}
      </div>
    </div>
  );
}
