import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles, Volume2 } from 'lucide-react';
import { LEVEL_META } from '../data/lessonIndex';
import { useProgress } from '../context/ProgressContext';
import { cn } from '../lib/utils';

const LEVELS = [
  {
    level: 'N5',
    kana: 'あ',
    jp: 'しょきゅう Ⅰ',
    title: 'একদম শুরু থেকে',
    text: 'হিরাগানা, সহজ শব্দ, ১২০টি কাঞ্জি ও কথোপকথন।',
    action: 'N5 পড়া শুরু করো',
    accent: 'red',
  },
  {
    level: 'N4',
    kana: 'ア',
    jp: 'しょきゅう Ⅱ',
    title: 'ভিত্তি আরও শক্ত করো',
    text: 'N5-এর পরে নতুন শব্দ, বাক্যের ধরন ও অনুশীলন।',
    action: 'N4 পড়া শুরু করো',
    accent: 'teal',
  },
];

const preloadLevelWords = () => import('./LevelWords');

const ACCENTS = {
  red: {
    badge: 'bg-accent text-white shadow-accent/25',
    text: 'text-accent',
    soft: 'bg-accent/10',
    ring: 'ring-accent/35',
  },
  teal: {
    badge: 'bg-success text-white shadow-success/25',
    text: 'text-success',
    soft: 'bg-success/10',
    ring: 'ring-success/35',
  },
};

export default function Home() {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();

  const startLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/learn/${nextLevel}`);
  };

  return (
    <div className="relative mx-auto max-w-6xl pb-2">
      <div className="home-glow-red absolute -left-20 top-20 -z-10 h-64 w-64" />
      <div className="home-glow-teal absolute -right-20 top-40 -z-10 h-72 w-72" />

      <section className="neu relative overflow-hidden">
        <div className="home-grid pointer-events-none absolute inset-0 opacity-70" />
        <div className="home-glow-red absolute -right-24 -top-24 h-72 w-72" />
        <div className="relative grid items-center gap-8 p-6 md:p-10 lg:grid-cols-[1.08fr_0.92fr] lg:p-12">
          <div className="text-center lg:text-left">
            <div className="chip mx-auto w-fit text-accent lg:mx-0">
              <Sparkles size={13} />
              <span className="jp">みなさん</span> ・ Minna no Nihongo
            </div>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.13] tracking-tight md:text-6xl">
              জাপানি শেখার
              <span className="block text-accent">নতুন অভিজ্ঞতা।</span>
            </h1>
            <p className="jp subtext mt-3 text-xs font-bold tracking-wide md:text-sm">
              まいにち、すこしずつ。
            </p>
            <p className="subtext mx-auto mt-4 max-w-xl text-sm leading-7 md:text-base lg:mx-0">
              Minna no Nihongo-র N5 ও N4—বাংলা অর্থ, কানা, কাঞ্জি, অডিও ও অনুশীলন। লেভেল বাছো, আজ থেকেই শুরু করো।
            </p>

            <div className="mx-auto mt-6 grid max-w-lg grid-cols-3 gap-2 lg:mx-0">
              {[
                ['২,৬৯২', 'শব্দ'],
                ['৫০', 'লেসন'],
                ['১২০', 'N5 কাঞ্জি'],
              ].map(([value, label]) => (
                <div key={label} className="neu-inset rounded-2xl px-2 py-3">
                  <div className="text-lg font-extrabold text-accent md:text-xl">{value}</div>
                  <div className="subtext mt-0.5 text-[10px] font-bold md:text-[11px]">{label}</div>
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-[11px] font-bold text-success lg:justify-start">
              <span className="flex items-center gap-1.5"><CheckCircle2 size={14} /> লগইন ছাড়াই শেখা যাবে</span>
              <span className="flex items-center gap-1.5"><Volume2 size={14} /> শব্দ ও উচ্চারণ শোনো</span>
            </div>
          </div>

          <div className="relative mx-auto h-[280px] w-full max-w-[370px]" aria-hidden="true">
            <div className="home-glow-red absolute inset-5" />
            <div className="neu-inset absolute inset-0 rounded-full">
              <div className="absolute inset-7 rounded-full border border-dashed border-accent/25" />
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-accent text-white shadow-2xl shadow-accent/30 md:h-44 md:w-44">
                  <span className="jp text-7xl font-extrabold md:text-8xl">あ</span>
                  <span className="jp absolute -bottom-3 rounded-full bg-[var(--surface)] px-4 py-1.5 text-[11px] font-extrabold text-accent shadow-lg">
                    はじめまして
                  </span>
                </div>
              </div>
            </div>
            <div className="neu-sm home-float absolute -left-1 top-9 flex items-center gap-2 px-3 py-2.5">
              <span className="jp flex h-9 w-9 items-center justify-center rounded-xl bg-success/15 text-lg font-extrabold text-success">ア</span>
              <span>
                <span className="block text-[10px] font-extrabold">N4</span>
                <span className="jp subtext block text-[9px]">つぎのステップ</span>
              </span>
            </div>
            <div className="neu-sm home-float-delayed absolute -right-1 bottom-10 px-4 py-3 text-center">
              <span className="block text-lg font-extrabold text-accent">120</span>
              <span className="subtext block text-[9px] font-bold">N5 かんじ</span>
            </div>
            <span className="jp subtext absolute right-2 top-1 text-[10px] font-bold">まいにち、すこしずつ</span>
          </div>
        </div>
      </section>

      <section className="relative z-10 -mt-5 px-2 sm:px-6 md:-mt-7" aria-labelledby="level-title">
        <h2 id="level-title" className="sr-only">তোমার লেভেল বাছো</h2>
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {LEVELS.map((item) => {
            const selected = progress.level === item.level;
            const meta = LEVEL_META[item.level];
            const accent = ACCENTS[item.accent];
            return (
              <button
                key={item.level}
                type="button"
                onPointerDown={preloadLevelWords}
                onPointerEnter={preloadLevelWords}
                onFocus={preloadLevelWords}
                onClick={() => startLevel(item.level)}
                aria-label={`${item.level} শব্দ দিয়ে শুরু করো`}
                className={cn(
                  'group relative overflow-hidden p-6 text-left transition duration-300 hover:-translate-y-1.5 md:p-7',
                  'neu', selected && `ring-2 ${accent.ring}`,
                )}
              >
                <span className={cn('absolute inset-x-0 top-0 h-1.5', item.accent === 'red' ? 'bg-accent' : 'bg-success')} />
                <span className={cn('absolute -bottom-16 -right-12 h-44 w-44 rounded-full transition duration-500 group-hover:scale-125', accent.soft)} />
                <span className="jp pointer-events-none absolute -bottom-8 right-3 text-[112px] font-extrabold leading-none opacity-[0.045]">{item.kana}</span>

                <span className="relative block">
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span className={cn('jp flex h-14 w-14 items-center justify-center rounded-2xl text-2xl font-extrabold shadow-lg', accent.badge)}>
                        {item.kana}
                      </span>
                      <span>
                        <span className={cn('block text-xl font-extrabold', accent.text)}>{item.level}</span>
                        <span className="jp subtext block text-[10px] font-bold">{item.jp}</span>
                      </span>
                    </span>
                    {selected && <CheckCircle2 size={22} className="shrink-0 text-success" aria-label="নির্বাচিত লেভেল" />}
                  </span>

                  <span className="mt-5 block text-lg font-extrabold">{item.title}</span>
                  <span className="subtext mt-1.5 block text-sm leading-6">{item.text}</span>
                  <span className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="chip">{meta.lessons.toLocaleString('bn-BD')}টি লেসন</span>
                    <span className="chip">{meta.words.toLocaleString('bn-BD')}টি শব্দ</span>
                    {item.level === 'N5' && <span className="chip">১২০টি কাঞ্জি</span>}
                  </span>
                  <span className={cn('mt-5 inline-flex items-center gap-2 text-sm font-extrabold', accent.text)}>
                    {item.action}
                    <span className={cn('flex h-8 w-8 items-center justify-center rounded-full transition group-hover:translate-x-1', accent.soft)}>
                      <ArrowRight size={16} />
                    </span>
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <p className="subtext mt-6 text-center text-[11px] leading-6">
        <span className="jp">かな → たんご → きょうかしょ → かいわ → クイズ</span>
        <span className="hidden sm:inline"> ・ </span>
        <br className="sm:hidden" />
        ছোট ছোট ধাপে এগিয়ে যাও
      </p>
    </div>
  );
}