import { useNavigate } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Home } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { cn } from '../lib/utils';

export const FLOW_STEPS = [
  {
    id: 'vocabulary',
    jp: '単語',
    bn: 'শব্দের অর্থ',
    short: 'শব্দ',
    sub: 'লেভেল অনুযায়ী শব্দ ও বাংলা অর্থ',
    path: (level) => `/vocabulary/${level}`,
  },
  {
    id: 'textbook',
    jp: '教科書',
    bn: 'টেক্সটবুক',
    short: 'বই',
    sub: '単語・文型・例文・会話・文法',
    path: (level, bookLesson = 1) => `/textbook/${level}/${bookLesson || 1}`,
  },
  {
    id: 'kana',
    jp: 'かな',
    bn: 'হিরাগানা / কাতাকানা',
    short: 'কানা',
    sub: 'Stroke order দেখে ধাপে ধাপে লেখা',
    path: () => '/kana',
  },
  {
    id: 'kanji',
    jp: '漢字',
    bn: 'কাঞ্জি',
    short: 'কাঞ্জি',
    sub: 'অর্থ, পড়া, stroke ও হাতে লেখা',
    path: (level) => `/kanji/${level}`,
  },
  {
    id: 'quiz',
    jp: '練習',
    bn: 'লেসন-ভিত্তিক কুইজ',
    short: 'লেসন কুইজ',
    sub: 'প্রতিটি লেসনের প্রশ্ন অনুশীলন',
    path: (level) => `/quiz/${level}`,
  },
  {
    id: 'random',
    jp: 'ランダム',
    bn: 'র‍্যান্ডম কুইজ',
    short: 'র‍্যান্ডম',
    sub: 'প্রতিবার নতুন প্রশ্ন',
    path: (level) => `/quiz/${level}/random`,
  },
  {
    id: 'mock',
    jp: '模擬試験',
    bn: 'মক টেস্ট',
    short: 'মক টেস্ট',
    sub: 'সব মিলিয়ে নিজেকে যাচাই',
    path: (level) => `/mock-test/${level}`,
  },
];

export function flowIndex(id) {
  return FLOW_STEPS.findIndex((step) => step.id === id);
}

export function FlowStepper({ level, current }) {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const activeLevel = ['N5', 'N4'].includes(level) ? level : (progress.level || 'N5');
  const currentIndex = flowIndex(current);

  const go = (step) => {
    setLevel(activeLevel);
    navigate(step.path(activeLevel, progress.book?.[activeLevel] || 1));
  };

  return (
    <div className="neu-inset no-scrollbar flex gap-2 overflow-x-auto rounded-[22px] p-2" aria-label="শেখার ধাপ">
      {FLOW_STEPS.map((step, index) => {
        const active = step.id === current;
        const done = currentIndex >= 0 && index < currentIndex;
        return (
          <button
            key={step.id}
            onClick={() => go(step)}
            aria-current={active ? 'step' : undefined}
            className={cn(
              'flex min-w-[92px] flex-1 flex-col items-center gap-1 rounded-2xl px-2 py-2.5 text-center transition',
              active ? 'neu-btn text-accent' : 'hover:text-accent',
            )}
          >
            <span className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold',
              active ? 'bg-accent text-white' : done ? 'bg-success text-white' : 'neu-sm subtext',
            )}>
              {done ? <Check size={14} /> : index + 1}
            </span>
            <span className="jp text-[10px] font-bold leading-tight">{step.jp}</span>
            <span className="text-[11px] font-extrabold leading-tight">{step.short}</span>
          </button>
        );
      })}
    </div>
  );
}

export function FlowNav({ level, current, className }) {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const activeLevel = ['N5', 'N4'].includes(level) ? level : (progress.level || 'N5');
  const index = flowIndex(current);
  if (index < 0) return null;

  const previous = FLOW_STEPS[index - 1];
  const next = FLOW_STEPS[index + 1];

  const go = (step) => {
    if (!step) {
      navigate('/');
      return;
    }
    setLevel(activeLevel);
    navigate(step.path(activeLevel, progress.book?.[activeLevel] || 1));
  };

  return (
    <div className={cn('neu flex flex-wrap items-center justify-between gap-3 !rounded-[24px] p-4', className)}>
      <button onClick={() => go(previous)} className="neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold">
        {previous ? <><ChevronLeft size={17} /> আগের ধাপ: {previous.short}</> : <><Home size={16} /> হোম</>}
      </button>
      <div className="text-center">
        <div className="text-xs font-extrabold text-accent">ধাপ {index + 1} / {FLOW_STEPS.length} ・ <span className="jp">{FLOW_STEPS[index].jp}</span></div>
        <div className="subtext mt-0.5 hidden text-[11px] sm:block">{FLOW_STEPS[index].sub}</div>
      </div>
      <button onClick={() => go(next)} className="neu-btn inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-accent">
        {next ? <>পরের ধাপ: {next.short} <ChevronRight size={17} /></> : <>শেষ ・ হোম <Home size={16} /></>}
      </button>
    </div>
  );
}
