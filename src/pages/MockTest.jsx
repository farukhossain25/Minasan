import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardCheck, Play, RotateCcw } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { FlowNav } from '../components/LearningFlow';
import QuizRunner from '../components/QuizRunner';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { buildMockTest } from '../lib/quiz';
import { cn } from '../lib/utils';

const data = { N5, N4 };

export default function MockTest() {
  const { level: levelParam } = useParams();
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    setSession(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const start = () => setSession(buildMockTest({ level, data }));

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: `${level} মক টেস্ট` }]} />
      <SectionTitle
        jp="もぎしけん"
        bn={`${level} মক টেস্ট ・ もぎしけん`}
        sub="কানা, কাঞ্জি, শব্দ ও grammar — সব মিলিয়ে শেষ ধাপের পরীক্ষা।"
        action={(
          <div className="neu-inset flex rounded-2xl p-1">
            {['N5', 'N4'].map((lv) => (
              <button key={lv} onClick={() => navigate(`/mock-test/${lv}`)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
            ))}
          </div>
        )}
      />


      {!session ? (
        <NeuCard className="relative overflow-hidden">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/10" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-4">
              <div className="neu-inset flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] text-accent"><ClipboardCheck size={30} /></div>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl font-extrabold">প্রস্তুত? ・ じゅんびはいい？</h2>
                <p className="subtext mt-1 text-sm">মোট ২৫টি প্রশ্ন ・ সময়সীমা নেই ・ negative marking নেই</p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['かな', 'কানা', '৪টি প্রশ্ন', 'হিরাগানা / কাতাকানা'],
                ['かんじ', 'কাঞ্জি', '৪টি প্রশ্ন', `${level}-এর かんじ`],
                ['たんご', 'শব্দ', '৮টি প্রশ্ন', 'জাপানি ↔ বাংলা'],
                ['ぶんぽう', 'ব্যাকরণ', '৯টি প্রশ্ন', 'লেসন ১–২৫'],
              ].map(([jp, bn, count, sub]) => (
                <div key={jp} className="neu-sm p-4">
                  <div className="jp text-lg font-extrabold text-accent">{jp}</div>
                  <div className="mt-1 font-extrabold">{bn}</div>
                  <div className="mt-1 text-sm font-bold">{count}</div>
                  <div className="subtext text-xs">{sub}</div>
                </div>
              ))}
            </div>

            <div className="neu-inset mt-5 rounded-[22px] p-4 text-sm leading-7">
              <b>নিয়ম:</b> প্রতিটি প্রশ্নের উত্তর দিলে সঠিক উত্তর ও ব্যাখ্যা দেখাবে। শেষে মোট নম্বর ও ভুল উত্তরের review পাবে। পাস মার্ক <b>৬০%</b>।
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <NeuButton className="!bg-accent-fill !text-white" onClick={start}><Play size={17} /> মক টেস্ট শুরু ・ スタート</NeuButton>
              <NeuButton onClick={() => navigate(`/quiz/${level}`)}><BookOpen size={16} /> আগে লেসন কুইজ</NeuButton>
            </div>
          </div>
        </NeuCard>
      ) : (
        <div className="space-y-4">
          <QuizRunner
            questions={session}
            title={`${level} মক টেস্ট`}
            subtitle="かな・かんじ・たんご・ぶんぽう ・ মোট ২৫টি প্রশ্ন"
            onRestart={start}
            passMark={60}
          />
          <div className="flex justify-center">
            <NeuButton onClick={() => setSession(null)}><RotateCcw size={16} /> প্রশ্নপত্রে ফিরে যাও</NeuButton>
          </div>
        </div>
      )}

      <NeuCard className="flex flex-wrap items-center gap-3 !p-4">
        <CheckCircle2 className="shrink-0 text-success" size={22} />
        <p className="subtext min-w-0 flex-1 text-xs leading-6">মক টেস্টের প্রশ্নও প্রতিবার নতুন করে মেশানো হয়। ভুল হলে সংশ্লিষ্ট লেসনে ফিরে আবার পড়ে নাও।</p>
      </NeuCard>

      <FlowNav level={level} current="mock" />
    </div>
  );
}
