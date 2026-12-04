import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, CreditCard, Flame, Headphones, Layers, Library, Shuffle, Sparkles, Target } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { FlowStepper } from '../components/LearningFlow';
import { NeuButton, NeuCard, ProgressBar, SectionTitle, StatCard } from '../components/ui';
import { cn, lessonList, overallStats, quizStats, totalWords } from '../lib/utils';

const data = { N5, N4 };
const LEVEL_INFO = {
  N5: { title: 'N5 ・ 初級 Ⅰ', lessons: 'পাঠ ১–২৫', words: 1204, text: 'একদম শুরু থেকে — শব্দ, বই, কানা ও কাঞ্জি।' },
  N4: { title: 'N4 ・ 初級 Ⅱ', lessons: 'পাঠ ২৬–৫০', words: 1488, text: 'N5-এর পরে grammar ও নতুন শব্দ আরও শক্ত করো।' },
};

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
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'সুপ্রভাত' : hour < 17 ? 'শুভ দুপুর' : hour < 20 ? 'শুভ বিকেল' : 'শুভ রাত্রি';

  const startLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/vocabulary/${nextLevel}`);
  };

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
            <NeuButton
              className="!bg-accent !text-white"
              onClick={() => (lastLesson ? navigate(`/lesson/${level}/${lastN}`) : startLevel(level))}
            >
              <BookOpen size={17} /> {lastLesson ? `চালিয়ে যাও ・ 第${lastN}課` : 'লেভেল দিয়ে শুরু ・ はじめよう'}
            </NeuButton>
            <NeuButton onClick={() => navigate(`/textbook/${level}/${progress.book?.[level] || 1}`)}>教科書 ・ টেক্সটবুক</NeuButton>
            <NeuButton onClick={() => navigate(`/conversation/${level}`)}><Headphones size={17} /> 会話 ・ কথোপকথনের বই</NeuButton>
          </div>
        </div>
      </NeuCard>

      <section>
        <SectionTitle
          jp="レベル"
          bn="আগে তোমার লেভেল বাছো"
          sub="N5 বা N4 চাপলেই সেই লেভেলের শব্দের অর্থ খুলে যাবে — তারপর এক ধাপ করে এগোবে।"
        />
        <div className="grid gap-5 md:grid-cols-2">
          {['N5', 'N4'].map((lv) => {
            const info = LEVEL_INFO[lv];
            const selected = level === lv;
            return (
              <button
                key={lv}
                onClick={() => startLevel(lv)}
                className={cn('group relative overflow-hidden p-6 text-left transition hover:-translate-y-1 md:p-7', selected ? 'neu ring-2 ring-accent/40' : 'neu')}
              >
                <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-accent/10 transition group-hover:scale-125" />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <span className="chip text-accent">{info.title}</span>
                    {selected && <span className="chip text-success"><CheckCircle2 size={13} /> নির্বাচিত</span>}
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold">{lv} শব্দ দিয়ে শুরু করো</h3>
                  <p className="subtext mt-2 text-sm leading-6">{info.text}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="chip">পাঠ {info.lessons}</span>
                    <span className="chip">{info.words.toLocaleString()}টি শব্দ</span>
                    <span className="chip jp">単語・教科書・かな・漢字</span>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-accent">
                    {lv}-এর শব্দের অর্থ দেখো <ArrowRight size={17} className="transition group-hover:translate-x-1" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionTitle
          jp="学習の順番"
          bn="তোমার শেখার পথ ・ ステップ"
          sub="শব্দ → টেক্সটবুক → কানা → কাঞ্জি → লেসন কুইজ → র‍্যান্ডম কুইজ → মক টেস্ট"
        />
        <FlowStepper level={level} />
      </section>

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
        <SectionTitle jp="もっと"
          bn="আরও অনুশীলন"
          sub="会話の練習帳-এ শুনে শুনে কথা বলা শেখো — তারপর ব্যাকরণ, ফ্ল্যাশকার্ড ও কুইজ।"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: Headphones, title: 'কথোপকথনের বই', sub: '会話 ・ অটো-রিডিং', to: `/conversation/${level}` },
            { icon: Library, title: 'ব্যাকরণ', sub: '文法 ・ সহজ বাংলা নোট', to: '/grammar' },
            { icon: CreditCard, title: 'ফ্ল্যাশকার্ড', sub: 'カード ・ শব্দ মনে করো', to: '/cards' },
            { icon: Shuffle, title: 'র‍্যান্ডম কুইজ', sub: 'ランダム ・ নতুন প্রশ্ন', to: `/quiz/${level}/random` },
            { icon: ClipboardCheck, title: 'মক টেস্ট', sub: '模擬試験 ・ নিজেকে যাচাই', to: `/mock-test/${level}` },
          ].map(({ icon: Icon, title, sub, to }) => (
            <button key={title} onClick={() => navigate(to)} className="neu flex items-center gap-4 p-5 text-left transition hover:-translate-y-0.5">
              <span className="neu-inset flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-accent"><Icon size={21} /></span>
              <span className="min-w-0"><span className="block font-extrabold">{title}</span><span className="subtext block text-xs">{sub}</span></span>
            </button>
          ))}
        </div>
      </section>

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
