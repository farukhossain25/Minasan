import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, ClipboardCheck, Clock3, Play, RotateCcw, ShieldCheck } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useContent } from '../context/ContentContext';
import { filterHiddenLesson, isContentHidden } from '../lib/contentVisibility';
import { FlowNav } from '../components/LearningFlow';
import QuizRunner from '../components/QuizRunner';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { buildMockTest } from '../lib/quiz';
import { cn } from '../lib/utils';

export default function MockTest() {
  const { level: levelParam } = useParams();
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const { lessons: data, kana, kanji, settings, mockQuestions, hiddenItems } = useContent();
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const config = settings.mockTest;
  const [session, setSession] = useState(null);
  const testData = useMemo(() => ({ N5: data.N5.map((lesson) => filterHiddenLesson(lesson, hiddenItems, 'N5')), N4: data.N4.map((lesson) => filterHiddenLesson(lesson, hiddenItems, 'N4')) }), [data, hiddenItems]);
  const testKanji = useMemo(() => ({ N5: kanji.N5.filter((item) => !isContentHidden(hiddenItems, 'N5', 'kanji', 'kanji', item.k)), N4: kanji.N4.filter((item) => !isContentHidden(hiddenItems, 'N4', 'kanji', 'kanji', item.k)) }), [kanji, hiddenItems]);

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    setSession(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const start = () => {
    const questions = buildMockTest({
      level,
      data: testData,
      count: config.questionCount,
      difficulty: config.difficulty,
      kanjiData: testKanji,
      customQuestions: mockQuestions,
      hiddenItems,
      kanaData: kana,
    });
    setSession({
      id: `${Date.now()}-${questions.length}`,
      questions,
      durationSeconds: config.durationMinutes * 60,
      passMark: config.passMark,
      revealAnswers: config.difficulty !== 'hard',
    });
  };

  const displayCounts = config.questionCount === 25
    ? { kana: 4, kanji: 4, vocab: 8, grammar: 9 }
    : {
      kana: Math.max(1, Math.round(config.questionCount * 0.14)),
      kanji: Math.max(1, Math.round(config.questionCount * 0.16)),
      vocab: Math.max(1, Math.round(config.questionCount * 0.40)),
      grammar: Math.max(1, config.questionCount - Math.max(1, Math.round(config.questionCount * 0.14)) - Math.max(1, Math.round(config.questionCount * 0.16)) - Math.max(1, Math.round(config.questionCount * 0.40))),
    };
  const { kana: kanaCount, kanji: kanjiCount, vocab: vocabCount, grammar: grammarCount } = displayCounts;

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: `${level} মক টেস্ট` }]} />
      <SectionTitle
        jp="もぎしけん"
        bn={`${level} মক টেস্ট ・ もぎしけん`}
        sub="কঠিন, JLPT-ধাঁচের মিশ্র প্রশ্ন — নির্ধারিত সময়ের মধ্যে শেষ করতে হবে।"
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
                <p className="subtext mt-1 text-sm">
                  মোট {config.questionCount.toLocaleString('bn-BD')}টি প্রশ্ন ・ সময় {config.durationMinutes.toLocaleString('bn-BD')} মিনিট ・ পাস মার্ক {config.passMark.toLocaleString('bn-BD')}%
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ['かな', 'কানা', `${kanaCount}টি প্রশ্ন`, 'হিরাগানা / কাতাকানা'],
                ['かんじ', 'কাঞ্জি', `${kanjiCount}টি প্রশ্ন`, `${level}-এর かんじ ও পড়া`],
                ['たんご', 'শব্দ', `${vocabCount}টি প্রশ্ন`, 'জাপানি ↔ বাংলা / Romaji'],
                ['ぶんぽう', 'ব্যাকরণ', `${grammarCount}টি প্রশ্ন`, 'লেসন ১–২৫'],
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
              <b>কঠিন মোডের নিয়ম:</b> কাছাকাছি অপশন থেকে সঠিক উত্তর বাছতে হবে। উত্তর দেওয়ার পর সঙ্গে সঙ্গে সঠিক উত্তর দেখানো হবে না—জমা দেওয়ার পর ফলাফলের সঙ্গে উত্তর দেখা যাবে।
              <span className="mt-2 flex flex-wrap gap-2">
                <span className="badge badge-accent"><Clock3 size={13} /> সময় শেষ = স্বয়ংক্রিয় জমা</span>
                <span className="badge"><ShieldCheck size={13} /> negative marking নেই</span>
              </span>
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
            key={session.id}
            questions={session.questions}
            title={`${level} মক টেস্ট`}
            subtitle={`কঠিন মোড ・ ${session.questions.length}টি প্রশ্ন ・ ${config.durationMinutes} মিনিট`}
            onRestart={start}
            passMark={session.passMark}
            durationSeconds={session.durationSeconds}
            revealAnswers={session.revealAnswers}
          />
          <div className="flex justify-center">
            <NeuButton onClick={() => setSession(null)}><RotateCcw size={16} /> প্রশ্নপত্রে ফিরে যাও</NeuButton>
          </div>
        </div>
      )}

      <NeuCard className="flex flex-wrap items-center gap-3 !p-4">
        <CheckCircle2 className="shrink-0 text-success" size={22} />
        <p className="subtext min-w-0 flex-1 text-xs leading-6">মক টেস্টের প্রশ্নও প্রতিবার নতুন করে মেশানো হয়। সময় শেষ হওয়ার আগেই সব প্রশ্নের উত্তর দাও; ভুল হলে সংশ্লিষ্ট লেসনে ফিরে আবার পড়ে নাও।</p>
      </NeuCard>

      <FlowNav level={level} current="mock" />
    </div>
  );
}
