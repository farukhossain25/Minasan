import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import { LEVEL_META } from '../data/lessonIndex';
import { useProgress } from '../context/ProgressContext';
import { cn } from '../lib/utils';

const LEVELS = [
  {
    level: 'N5',
    jp: 'しょきゅう Ⅰ',
    title: 'একদম শুরু থেকে',
    text: 'হিরাগানা, সহজ শব্দ, ১২০টি কাঞ্জি ও কথোপকথন।',
  },
  {
    level: 'N4',
    jp: 'しょきゅう Ⅱ',
    title: 'ভিত্তি আরও শক্ত করো',
    text: 'N5-এর পরে নতুন শব্দ, বাক্যের ধরন ও অনুশীলন।',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();

  const startLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/learn/${nextLevel}`);
  };

  return (
    <div className="mx-auto max-w-4xl py-2 md:py-8">
      <section className="px-2 text-center">
        <div className="chip mx-auto w-fit text-accent">
          <Sparkles size={13} />
          <span className="jp">みんなの日本語</span> ・ Minna no Nihongo
        </div>
        <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
          জাপানি শেখো <span className="text-accent">সহজে</span>।
        </h1>
        <p className="jp subtext mt-2 text-xs font-bold md:text-sm">にほんごを はじめよう</p>
        <p className="subtext mx-auto mt-4 max-w-xl text-sm leading-7 md:text-base">
          বাংলা অর্থ, কানা, কাঞ্জি, অটো-রিডিং ও কুইজ। নিচের লেভেলে চাপলেই পড়া শুরু।
        </p>
        <p className="subtext mt-3 text-[11px] font-semibold md:text-xs">
          ২,৬৯২টি শব্দ ・ ৫০টি লেসন ・ লগইন ছাড়াই শেখা যাবে
        </p>
      </section>

      <section className="mt-8 md:mt-10" aria-labelledby="level-title">
        <h2 id="level-title" className="sr-only">তোমার লেভেল বাছো</h2>
        <div className="grid gap-4 md:grid-cols-2 md:gap-6">
          {LEVELS.map((item) => {
            const selected = progress.level === item.level;
            const meta = LEVEL_META[item.level];
            return (
              <button
                key={item.level}
                type="button"
                onClick={() => startLevel(item.level)}
                aria-label={`${item.level} শব্দ দিয়ে শুরু করো`}
                className={cn(
                  'group relative overflow-hidden p-6 text-left transition duration-200 hover:-translate-y-1 md:p-8',
                  selected ? 'neu ring-2 ring-accent/35' : 'neu',
                )}
              >
                <span className="absolute -right-12 -top-12 h-36 w-36 rounded-full bg-accent/10 transition duration-300 group-hover:scale-125" />
                <span className="relative block">
                  <span className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-3">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-xl font-extrabold text-white shadow-lg shadow-accent/20">
                        {item.level}
                      </span>
                      <span>
                        <span className="jp block text-[11px] font-bold text-accent">{item.jp}</span>
                        <span className="mt-0.5 block text-lg font-extrabold">{item.title}</span>
                      </span>
                    </span>
                    {selected && <CheckCircle2 size={22} className="shrink-0 text-success" aria-label="নির্বাচিত লেভেল" />}
                  </span>

                  <span className="subtext mt-6 block text-sm leading-6">{item.text}</span>
                  <span className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="chip">{meta.lessons.toLocaleString('bn-BD')}টি লেসন</span>
                    <span className="chip">{meta.words.toLocaleString('bn-BD')}টি শব্দ</span>
                    {item.level === 'N5' && <span className="chip text-accent">১২০টি কাঞ্জি</span>}
                  </span>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-accent">
                    {item.level} পড়া শুরু করো
                    <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <p className="subtext mt-7 text-center text-[11px] leading-6">
        <span className="jp">かな → たんご → きょうかしょ → かいわ → クイズ</span>
        <span className="hidden sm:inline"> ・ </span>
        <br className="sm:hidden" />
        ছোট ছোট ধাপে এগিয়ে যাও
      </p>
    </div>
  );
}