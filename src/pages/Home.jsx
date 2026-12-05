import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, Flame, Headphones,
  LibraryBig, Play, Sparkles, Target, Trophy, Volume2, Layers3, Languages, BookMarked,
} from 'lucide-react';
import { LESSON_INDEX, LEVEL_META } from '../data/lessonIndex';
import { useProgress } from '../context/ProgressContext';
import { useContent } from '../context/ContentContext';
import { visibleKanji, visibleLessons } from '../lib/contentVisibility';
import { useOnboarding } from '../context/OnboardingContext';
import JapanScene3D from '../components/JapanScene3D';
import { NeuButton, NeuCard, ProgressBar } from '../components/ui';
import { cn } from '../lib/utils';

const LEVELS = [
  {
    level: 'N5', kana: 'あ', jp: 'しょきゅう Ⅰ', title: 'একদম শুরু থেকে',
    text: 'হিরাগানা, সহজ শব্দ, ১২০টি কাঞ্জি ও দৈনন্দিন কথোপকথন।',
    action: 'N5 পড়া শুরু করো', tone: 'accent',
  },
  {
    level: 'N4', kana: 'ア', jp: 'しょきゅう Ⅱ', title: 'ভিত্তি আরও শক্ত করো',
    text: 'N5-এর পরে নতুন শব্দ, বাক্যের ধরন ও বাস্তব অনুশীলন।',
    action: 'N4 পড়া শুরু করো', tone: 'success',
  },
];

const QUICK_LINKS = [
  { to: (level) => `/learn/${level}/1`, icon: LibraryBig, jp: 'たんご', bn: 'শব্দভান্ডার', sub: 'লেসন অনুযায়ী শব্দ' },
  { to: (level) => `/textbook/${level}/1`, icon: BookOpen, jp: 'きょうかしょ', bn: 'টেক্সটবুক', sub: 'বইয়ের ক্রম ও বাক্য' },
  { to: (level) => `/conversation/${level}`, icon: Headphones, jp: 'かいわ', bn: 'কথোপকথন', sub: 'শুনে শুনে বলা' },
  { to: () => '/kana', icon: Sparkles, jp: 'かな', bn: 'কানা', sub: 'লেখা ও stroke order' },
  { to: (level) => `/quiz/${level}`, icon: ClipboardCheck, jp: 'れんしゅう', bn: 'লেসন কুইজ', sub: 'নিজেকে যাচাই করো' },
  { to: (level) => `/mock-test/${level}`, icon: Trophy, jp: 'もぎしけん', bn: 'মক টেস্ট', sub: 'সময় ধরে কঠিন প্রস্তুতি' },
  { to: () => '/cards', icon: Layers3, jp: 'カード', bn: 'ফ্ল্যাশকার্ড', sub: 'দ্রুত রিভিশন' },
  { to: () => '/grammar', icon: BookMarked, jp: 'ぶんぽう', bn: 'ব্যাকরণ', sub: 'সহজ বাংলা নোট' },
];

function levelProgress(progress, level) {
  const lessons = LESSON_INDEX[level];
  let complete = 0;
  let answered = 0;
  let correct = 0;
  lessons.forEach((lesson) => {
    const result = progress.quiz?.[level]?.[lesson.n];
    if (!result) return;
    const done = Object.keys(result).length;
    answered += done;
    correct += Object.values(result).filter(Boolean).length;
    if (done >= lesson.questions) complete += 1;
  });
  return { complete, answered, correct, percent: Math.round((complete / lessons.length) * 100) };
}

export default function Home() {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const { lessons: rawLessons, kanji: rawKanji, hiddenItems, settings, activePrefectures } = useContent();
  const lessons = visibleLessons(rawLessons, hiddenItems);
  const kanji = visibleKanji(rawKanji, hiddenItems);
  const onboarding = useOnboarding();
  const level = progress.level || 'N5';
  const continueLesson = Math.min(25, Math.max(1, Number(progress.last?.[level]) || Number(progress.book?.[level]) || 1));
  const continueData = LESSON_INDEX[level][continueLesson - 1];
  const currentStats = levelProgress(progress, level);
  const streak = Number(progress.streak?.count) || 0;
  const knownWords = Object.values(progress.known || {}).filter(Boolean).length;
  const learnedKanji = Object.keys(progress.kanjiLearned?.[level] || {}).length;
  const totalWords = (lessons.N5?.length ? lessons.N5 : []).reduce((sum, lesson) => sum + (lesson.v?.length || 0), 0)
    + (lessons.N4 || []).reduce((sum, lesson) => sum + (lesson.v?.length || 0), 0);
  const totalKanji = (kanji.N5?.length || 0) + (kanji.N4?.length || 0);
  const destination = activePrefectures.find((item) => item.id === onboarding.prefectureId) || activePrefectures[0];
  const titleLines = String(settings.heroTitle || 'জাপানি শেখার\nনতুন অভিজ্ঞতা।').split('\n');

  const startLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/learn/${nextLevel}/1`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-2">
      <section className="relative overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--surface)] shadow-sm">
        <div className="home-grid pointer-events-none absolute inset-0 opacity-45" />
        <div className="home-glow-red pointer-events-none absolute -right-20 -top-28 h-80 w-80" />
        <div className="relative grid gap-7 p-5 sm:p-7 lg:grid-cols-[1.15fr_.85fr] lg:p-9">
          <div>
            <div className="badge badge-accent"><Sparkles size={13} /><span className="jp">みなさん</span> ・ Minna no Nihongo</div>
            <h1 className="mt-4 text-[2rem] font-extrabold leading-[1.18] tracking-[-0.035em] sm:text-4xl md:text-[3.2rem]">
              {titleLines[0]}
              {titleLines.slice(1).map((line, index) => <span key={index} className="block text-accent">{line}</span>)}
            </h1>
            <p className="jp subtext mt-3 text-xs font-bold">まいにち、すこしずつ。</p>
            <p className="subtext mt-3 max-w-xl text-sm leading-7 md:text-[15px]">
              {settings.heroSubtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link to={`/lesson/${level}/${continueLesson}`} onClick={() => setLevel(level)} className="btn btn-primary inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[13px] px-5 text-sm font-extrabold">
                <Play size={17} /> {currentStats.answered ? 'শেখা চালিয়ে যাও' : 'আজকের পড়া শুরু করো'} <ArrowRight size={16} />
              </Link>
              <span className="subtext text-xs font-semibold"><span className="jp">{level} ・ だい{continueLesson}か</span> ・ {continueData.tb}</span>
            </div>
            <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-bold text-success">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} /> লগইন ছাড়াই শেখা যাবে</span>
              <span className="flex items-center gap-1.5"><Volume2 size={14} /> শব্দ ও উচ্চারণ শোনো</span>
            </div>
          </div>

          <div className="rounded-[20px] border border-[var(--line)] bg-[var(--surface-subtle)] p-4 sm:p-5">
            {destination && (
              <div className="mb-4">
                <JapanScene3D scene={destination.scene} name={destination.nameBn} compact />
                <div className="mt-2 flex items-center justify-between gap-2 text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-accent"><Sparkles size={13} /> তোমার গন্তব্য: {destination.nameBn}</span>
                  <span className="jp subtext">{destination.nameJp}</span>
                </div>
              </div>
            )}
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="eyebrow jp">きょうの がくしゅう</div>
                <h2 className="mt-1 text-lg font-extrabold">আজকের শেখার অবস্থা</h2>
              </div>
              <span className="flex items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-xs font-extrabold text-warning shadow-sm">
                <Flame size={16} /> {streak.toLocaleString('bn-BD')} দিন
              </span>
            </div>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {[
                [totalWords.toLocaleString('bn-BD'), 'মোট শব্দ'],
                [((lessons.N5?.length || 0) + (lessons.N4?.length || 0)).toLocaleString('bn-BD'), 'লেসন'],
                [(kanji.N5?.length || 0).toLocaleString('bn-BD'), 'N5 কাঞ্জি'],
              ].map(([value, label]) => (
                <div key={label} className="rounded-[14px] border border-[var(--line)] bg-[var(--surface)] px-2 py-3 text-center">
                  <div className="text-lg font-extrabold text-accent md:text-xl">{value}</div>
                  <div className="subtext mt-0.5 text-[10px] font-bold">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span>{level} লেসন সম্পন্ন</span>
                <span className="text-success">{currentStats.complete.toLocaleString('bn-BD')}/২৫</span>
              </div>
              <ProgressBar value={currentStats.percent} label={`${level} লেসন অগ্রগতি`} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[14px] bg-[var(--surface)] p-3">
                <div className="flex items-center gap-2 text-success"><Target size={16} /><span className="text-lg font-extrabold">{knownWords.toLocaleString('bn-BD')}</span></div>
                <div className="subtext mt-1 text-[10px] font-semibold">আয়ত্ত করা শব্দ</div>
              </div>
              <div className="rounded-[14px] bg-[var(--surface)] p-3">
                <div className="flex items-center gap-2 text-accent"><Languages size={16} /><span className="text-lg font-extrabold">{learnedKanji.toLocaleString('bn-BD')}</span></div>
                <div className="subtext mt-1 text-[10px] font-semibold">{level} কাঞ্জি শেখা</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="level-title">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <div className="eyebrow jp">レベルをえらぶ</div>
            <h2 id="level-title" className="section-title mt-1">তোমার লেভেল বাছো</h2>
          </div>
          <span className="subtext hidden text-xs sm:block">একটি লেভেল দিয়ে শুরু করো</span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {LEVELS.map((item) => {
            const selected = level === item.level;
            const meta = LEVEL_META[item.level];
            const accent = item.tone === 'accent';
            return (
              <button
                key={item.level}
                type="button"
                onPointerDown={() => import('./LevelWords')}
                onPointerEnter={() => import('./LevelWords')}
                onFocus={() => import('./LevelWords')}
                onClick={() => startLevel(item.level)}
                aria-label={`${item.level} শব্দ দিয়ে শুরু করো`}
                className={cn('group relative overflow-hidden rounded-[20px] border bg-[var(--surface)] p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-6', selected ? (accent ? 'border-accent ring-2 ring-accent/20' : 'border-success ring-2 ring-success/20') : 'border-[var(--line)]')}
              >
                <span className={cn('absolute inset-x-0 top-0 h-1', accent ? 'bg-accent-fill' : 'bg-success-fill')} />
                <span className="relative flex items-start justify-between gap-3">
                  <span className="flex items-center gap-3">
                    <span className={cn('jp flex h-[52px] w-[52px] items-center justify-center rounded-[15px] text-2xl font-extrabold', accent ? 'bg-accent/10 text-accent' : 'bg-success/10 text-success')}>{item.kana}</span>
                    <span>
                      <span className={cn('block text-xl font-extrabold', accent ? 'text-accent' : 'text-success')}>{item.level}</span>
                      <span className="jp subtext block text-[10px] font-bold">{item.jp}</span>
                    </span>
                  </span>
                  {selected && <CheckCircle2 size={21} className="shrink-0 text-success" aria-label="নির্বাচিত লেভেল" />}
                </span>
                <span className="relative mt-4 block text-lg font-extrabold">{item.title}</span>
                <span className="subtext mt-1.5 block text-sm leading-6">{item.text}</span>
                <span className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="badge">{meta.lessons.toLocaleString('bn-BD')}টি লেসন</span>
                  <span className="badge">{meta.words.toLocaleString('bn-BD')}টি শব্দ</span>
                  {item.level === 'N5' && <span className="badge">১২০টি কাঞ্জি</span>}
                </span>
                <span className={cn('mt-5 inline-flex items-center gap-2 text-sm font-extrabold', accent ? 'text-accent' : 'text-success')}>
                  {item.action}
                  <span className={cn('flex h-8 w-8 items-center justify-center rounded-full transition group-hover:translate-x-1', accent ? 'bg-accent/10' : 'bg-success/10')}><ArrowRight size={16} /></span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="quick-title">
        <div className="mb-4">
          <div className="eyebrow jp">クイックアクセス</div>
          <h2 id="quick-title" className="section-title mt-1">যা দিয়ে আজ পড়বে</h2>
          <p className="subtext mt-1.5 text-sm">শেখার ধারা বজায় রাখতে সরাসরি প্রয়োজনীয় অংশে যাও।</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {QUICK_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.bn} to={typeof item.to === 'function' ? item.to(level) : item.to} className="group rounded-[17px] border border-[var(--line)] bg-[var(--surface)] p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-accent/40 hover:shadow-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--surface-subtle)] text-accent transition group-hover:bg-accent/10"><Icon size={19} /></span>
                <span className="mt-3 block text-sm font-extrabold">{item.bn}</span>
                <span className="jp subtext mt-0.5 block text-[10px] font-semibold">{item.jp}</span>
                <span className="subtext mt-2 block text-[11px] leading-5">{item.sub}</span>
              </Link>
            );
          })}
        </div>
      </section>

      <NeuCard className="flex flex-col gap-4 !p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[13px] bg-success/10 text-success"><BookOpen size={21} /></span>
          <div>
            <div className="eyebrow jp">おすすめの じゅんばん</div>
            <h2 className="mt-1 font-extrabold">আজকের ছোট পড়ার পরিকল্পনা</h2>
          </div>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-2 text-[11px] font-bold">
          {['১০ মিনিট শব্দ', '৫টি কাঞ্জি', '১টি কথোপকথন', '৫টি কুইজ'].map((step, index) => (
            <span key={step} className="inline-flex items-center gap-2">
              {index > 0 && <ArrowRight size={12} className="subtext hidden sm:block" />}
              <span className="badge">{step}</span>
            </span>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
