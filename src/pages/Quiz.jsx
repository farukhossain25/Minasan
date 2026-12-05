import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, ListChecks, Play, Shuffle } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useProgress } from '../context/ProgressContext';
import { FlowNav } from '../components/LearningFlow';
import QuizRunner from '../components/QuizRunner';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, ProgressBar, SectionTitle } from '../components/ui';
import { buildRandomQuiz } from '../lib/quiz';
import { visibleLessons } from '../lib/contentVisibility';
import { lessonKana } from '../lib/japanese';
import { cn, quizStats } from '../lib/utils';


export default function Quiz() {
  const { level: levelParam, mode: modeParam } = useParams();
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const { lessons: data, hiddenItems } = useContent();
  const visibleData = visibleLessons(data, hiddenItems);
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const mode = modeParam === 'random' ? 'random' : 'lesson';
  const [session, setSession] = useState(null);

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    setSession(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, mode]);

  const startRandom = () => setSession(buildRandomQuiz({ level, data: visibleData }));
  const goMode = (nextMode) => navigate(nextMode === 'random' ? `/quiz/${level}/random` : `/quiz/${level}`);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: `${level} কুইজ` }]} />
      <SectionTitle
        jp={mode === 'random' ? 'ランダム' : 'れんしゅう'}
        bn={mode === 'random' ? 'র‍্যান্ডম কুইজ ・ ランダムクイズ' : 'লেসন-ভিত্তিক কুইজ ・ れんしゅう'}
        sub={mode === 'random'
          ? 'প্রতিবার নতুন প্রশ্ন, নতুন ক্রম ও নতুন অপশন — একই কুইজ বারবার হবে না।'
          : `${level}-এর ২৫টি লেসনের প্রশ্ন ・ নিজের গতিতে অনুশীলন করো`}
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => navigate(mode === 'random' ? `/quiz/${lv}/random` : `/quiz/${lv}`)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />


      <div className="neu-inset flex rounded-[22px] p-1.5">
        <button onClick={() => goMode('lesson')} className={cn('flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold', mode === 'lesson' ? 'neu-btn text-accent' : 'subtext')}>
          <ListChecks size={17} /> লেসন-ভিত্তিক
        </button>
        <button onClick={() => goMode('random')} className={cn('flex flex-1 items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold', mode === 'random' ? 'neu-btn text-accent' : 'subtext')}>
          <Shuffle size={17} /> র‍্যান্ডম
        </button>
      </div>

      {mode === 'lesson' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleData[level].map((lesson) => {
            const st = quizStats(progress, level, lesson.n, lesson.q.length);
            return (
              <NeuCard key={lesson.n} className="flex flex-col !p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="chip text-accent jp">{lessonKana(lesson.n)}か</span>
                  {st?.complete && <CheckCircle2 size={20} className="text-success" />}
                </div>
                <h2 className="mt-3 text-lg font-extrabold"><KanaText jp={lesson.jp} romaji={lesson.jr} /></h2>
                <p className="subtext mt-1 line-clamp-2 flex-1 text-xs leading-5">{lesson.tb}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-[11px]">
                  <span className="chip">れんしゅう {lesson.q.length}টি প্রশ্ন</span>
                  {st && <span className="chip text-success">{st.right}/{st.total} সঠিক</span>}
                </div>
                {st && st.done > 0 && <ProgressBar value={(st.right / st.total) * 100} className="mt-3" />}
                <NeuButton className="mt-4 w-full" onClick={() => navigate(`/lesson/${level}/${lesson.n}?tab=quiz`)}>
                  <Play size={15} /> {st?.done ? 'আবার কুইজ দাও' : 'কুইজ শুরু'}
                </NeuButton>
              </NeuCard>
            );
          })}
        </div>
      ) : (
        <div className="space-y-5">
          {!session ? (
            <NeuCard className="text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent/10 text-accent"><Shuffle size={36} /></div>
              <h2 className="mt-4 text-2xl font-extrabold">নতুন র‍্যান্ডম কুইজ বানাও</h2>
              <p className="subtext mx-auto mt-2 max-w-lg text-sm leading-7">
                {level}-এর সব লেসন থেকে ৮টি শব্দ ও ৪টি grammar প্রশ্ন — মোট ১২টি। «শুরু করো» চাপলেই প্রশ্ন, অপশন ও ক্রম নতুন করে তৈরি হবে।
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px]">
                <span className="chip">たんご ৮টি</span>
                <span className="chip">ぶんぽう ৪টি</span>
                <span className="chip">প্রতিবার নতুন</span>
              </div>
              <NeuButton className="mt-6 !bg-accent-fill !text-white" onClick={startRandom}><Play size={17} /> শুরু করো ・ スタート</NeuButton>
            </NeuCard>
          ) : (
            <QuizRunner
              questions={session}
              title={`${level} র‍্যান্ডম কুইজ`}
              subtitle="৮টি শব্দ + ৪টি grammar ・ মোট ১২টি প্রশ্ন"
              onRestart={startRandom}
              passMark={60}
            />
          )}
          <NeuCard className="flex flex-wrap items-center gap-4 !p-4">
            <BookOpen className="shrink-0 text-accent" size={24} />
            <div className="min-w-0 flex-1">
              <div className="font-extrabold">আগে লেসন-ভিত্তিক কুইজ করবে?</div>
              <p className="subtext text-xs">লেসন ১–২৫-এর প্রশ্ন আলাদা করে অনুশীলন করতে পারো।</p>
            </div>
            <NeuButton onClick={() => goMode('lesson')}>লেসন কুইজ</NeuButton>
          </NeuCard>
        </div>
      )}

      <FlowNav level={level} current={mode === 'random' ? 'random' : 'quiz'} />
    </div>
  );
}
