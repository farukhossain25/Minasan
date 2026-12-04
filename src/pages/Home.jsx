import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Flame, Layers, Sparkles, Target } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { NeuButton, NeuCard, ProgressBar, SectionTitle, StatCard } from '../components/ui';
import { cn, lessonList, overallStats, quizStats, totalWords } from '../lib/utils';

const data = { N5, N4 };

export default function Home() {
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const level = progress.level;
  const lessons = lessonList(data, level);
  const stats = overallStats(progress, data);
  const knownCount = Object.keys(progress.known || {}).length;
  const accuracy = stats.answered ? Math.round((stats.correct / stats.answered) * 100) : 0;
  const lastN = progress.last[level];
  const lastLesson = lastN ? lessons[lastN - 1] : null;
  const nextN = lastN ? Math.min(lastN + 1, 25) : 1;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'সুপ্রভাত' : hour < 17 ? 'শুভ দুপুর' : hour < 20 ? 'শুভ বিকেল' : 'শুভ রাত্রি';

  return (
    <div className="space-y-7">
      <NeuCard className="relative overflow-hidden !p-6 md:!p-9">
        <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-accent/10" />
        <div className="relative">
          <div className="chip mb-3 w-fit text-accent"><Sparkles size={13} /> {greeting} ・ こんにちは</div>
          <h1 className="max-w-2xl text-3xl font-extrabold leading-tight md:text-5xl">
            জাপানি শেখো <span className="text-accent">সহজে</span>,<br className="hidden sm:block" /> একদম বইয়ের মতো।
          </h1>
          <p className="subtext mt-3 max-w-2xl text-sm leading-7 md:text-base">
            みんなの日本語 ・ Minna no Nihongo-র ৫০টি লেসনের <b>{totalWords(data).toLocaleString()}টি শব্দ</b>, 文型・例文・会話, অটো-রিডিং ও কুইজ — বাংলা ও জাপানি ভাষায়।
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <NeuButton className="!bg-accent !text-white" onClick={() => navigate(lastLesson ? `/lesson/${level}/${lastN}` : `/lesson/${level}/1`)}>
              <BookOpen size={17} /> {lastLesson ? `চালিয়ে যাও ・ 第${lastN}課` : 'শুরু করো ・ はじめよう'}
            </NeuButton>
            <NeuButton onClick={() => navigate('/textbook')}>教科書 ・ টেক্সটবুক</NeuButton>
          </div>
        </div>
      </NeuCard>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Flame} value={`${progress.streak?.count || 0} দিন`} label="টানা শেখা ・ 連続" />
        <StatCard icon={CheckCircle2} value={`${stats.completed}/${stats.totalLessons}`} label="লেসন শেষ ・ 完了" tone="success" />
        <StatCard icon={Layers} value={knownCount} label="শেখা শব্দ ・ 覚えた" />
        <StatCard icon={Target} value={`${accuracy}%`} label="সঠিক উত্তর ・ 正解率" tone="success" />
      </div>

      {lastLesson && (
        <NeuCard className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-accent jp">つづきから ・ 이어서</div>
            <h3 className="mt-1 text-lg font-extrabold">第{lastN}課 ・ {lastLesson.jp}</h3>
            <p className="subtext text-sm">{lastLesson.jr} — {lastLesson.tb}</p>
          </div>
          <NeuButton onClick={() => navigate(`/lesson/${level}/${lastN}`)}><ArrowRight size={16} /> পড়া শুরু</NeuButton>
        </NeuCard>
      )}

      <section>
        <SectionTitle
          jp="レッスン"
          bn="লেসন ・ পাঠ"
          sub={`${level} ・ 第1–25課 ・ প্রতিটি লেসনের সম্পূর্ণ 単語`}
          action={(
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => setLevel(lv)} className={cn('rounded-xl px-5 py-2 text-sm font-extrabold transition', level === lv ? 'neu-btn text-accent' : 'subtext')}>
                  {lv}
                </button>
              ))}
            </div>
          )}
        />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {lessons.map((lesson) => {
            const st = quizStats(progress, level, lesson.n, lesson.q.length);
            const seen = progress.visited?.[level]?.[lesson.n];
            return (
              <button key={lesson.n} onClick={() => navigate(`/lesson/${level}/${lesson.n}`)} className="neu group p-5 text-left transition hover:-translate-y-0.5">
                <div className="flex items-start justify-between gap-2">
                  <span className="chip text-accent jp">第{lesson.n}課</span>
                  {st?.complete && <CheckCircle2 size={20} className="text-success" />}
                </div>
                <h3 className="jp mt-3 text-xl font-extrabold">{lesson.jp}</h3>
                <div className="romaji mt-0.5">{lesson.jr}</div>
                <p className="subtext mt-2 line-clamp-2 text-sm leading-6">{lesson.tb}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="chip">単語 {lesson.v.length}</span>
                  <span className="chip">文法 {lesson.g.length}</span>
                  <span className="chip">会話</span>
                  <span className="chip">練習 {lesson.q.length}</span>
                </div>
                {st && st.done > 0 && (
                  <div className="mt-3">
                    <ProgressBar value={(st.right / st.total) * 100} />
                    <div className="subtext mt-1.5 text-[11px]">{st.complete ? 'সম্পন্ন' : `${st.done}/${st.total} প্রশ্ন`} ・ {st.right} সঠিক</div>
                  </div>
                )}
                {!st && seen && <div className="mt-3 text-[11px] font-semibold text-success">পড়া শুরু হয়েছে ・ 学習中</div>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
