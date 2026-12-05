import { useNavigate } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, CreditCard, Flame, Headphones, Languages, Layers, Library, Play, Shuffle, Sparkles, Target, Trophy } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import KanaText from '../components/KanaText';
import { NeuButton, NeuCard, ProgressBar, SectionTitle, StatCard } from '../components/ui';
import { lessonKana } from '../lib/japanese';
import { cn, lessonList, overallStats, quizStats, totalWords } from '../lib/utils';

const data = { N5, N4 };
const LEVEL_INFO = {
  N5: { title: 'N5 ・ しょきゅう Ⅰ', lessons: 'পাঠ ১–২৫', words: 1204, text: 'একদম শুরু থেকে — শব্দ, বই, কানা ও কাঞ্জি।' },
  N4: { title: 'N4 ・ しょきゅう Ⅱ', lessons: 'পাঠ ২৬–৫০', words: 1488, text: 'N5-এর পরে grammar ও নতুন শব্দ আরও শক্ত করো।' },
};

const PATH = [
  { icon: Sparkles, jp: 'かな', bn: 'কানা', text: 'হিরাগানা-কাতাকানা দেখে ও লিখে', to: () => '/kana' },
  { icon: Layers, jp: 'たんご', bn: 'শব্দ', text: 'লেসন অনুযায়ী অর্থ ও উচ্চারণ', to: (level) => `/vocabulary/${level}` },
  { icon: BookOpen, jp: 'きょうかしょ', bn: 'বই', text: 'বাক্য, উদাহরণ ও কথোপকথন', to: (level) => `/textbook/${level}/1` },
  { icon: ClipboardCheck, jp: 'れんしゅう', bn: 'কুইজ', text: 'নিজেকে যাচাই করে এগিয়ে যাও', to: (level) => `/quiz/${level}` },
];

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
  const kanjiDone = Object.keys(progress.kanjiLearned?.[level] || {}).length;
  const lessonPercent = Math.round((stats.completed / stats.totalLessons) * 100) || 0;

  const startLevel = (nextLevel) => {
    setLevel(nextLevel);
    navigate(`/learn/${nextLevel}/1`);
  };

  return (
    <div className="space-y-8">
      <NeuCard className="relative overflow-hidden !p-0">
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-success/10 blur-3xl" />
        <div className="relative grid items-center gap-7 p-6 md:p-9 lg:grid-cols-[1.15fr_0.85fr] lg:p-11">
          <div>
            <div className="chip mb-4 w-fit text-accent"><Sparkles size={13} /> {greeting} ・ <span className="jp">こんにちは</span></div>
            <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.22] tracking-tight md:text-5xl">
              জাপানি শেখো <span className="text-accent">সহজে</span>,<br className="hidden sm:block" /> একদম বইয়ের মতো।
            </h1>
            <p className="subtext mt-4 max-w-2xl text-sm leading-7 md:text-base">
              みんなの日本語 ・ Minna no Nihongo-র ৫০টি লেসনের <b className="text-[var(--text)]">{totalWords(data).toLocaleString()}টি শব্দ</b>, ぶんけい・れいぶん・かいわ, অটো-রিডিং ও কুইজ — বাংলা ও জাপানি ভাষায়।
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <NeuButton
                className="!bg-accent !px-5 !py-3 !text-white"
                onClick={() => (lastLesson ? navigate(`/lesson/${level}/${lastN}`) : startLevel(level))}
              >
                <Play size={17} fill="currentColor" /> {lastLesson ? `চালিয়ে যাও ・ ${lessonKana(lastN)}` : 'লেভেল দিয়ে শুরু ・ はじめよう'}
              </NeuButton>
              <NeuButton className="!px-5 !py-3" onClick={() => navigate(`/textbook/${level}/${progress.book?.[level] || 1}`)}><BookOpen size={17} /> きょうかしょ ・ টেক্সটবুক</NeuButton>
              <NeuButton className="!px-5 !py-3" onClick={() => navigate(`/conversation/${level}`)}><Headphones size={17} /> かいわ ・ কথোপকথনের বই</NeuButton>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold">
              <span className="subtext inline-flex items-center gap-1.5"><CheckCircle2 size={14} className="text-success" /> লগইন ছাড়াই শেখা যাবে</span>
              <span className="subtext inline-flex items-center gap-1.5"><Headphones size={14} className="text-accent" /> অটো-রিডিং ও হাতের লেখা</span>
            </div>
          </div>

          <div className="neu-inset relative mx-auto w-full max-w-sm overflow-hidden rounded-[28px] p-5 md:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="jp text-xs font-bold text-accent">きょうのべんきょう</div>
                <div className="mt-0.5 font-extrabold">আজকের পড়ার পথ</div>
              </div>
              <span className="neu flex h-12 w-12 items-center justify-center rounded-2xl text-xl font-extrabold text-accent jp">あ</span>
            </div>
            <div className="mt-5 space-y-2.5">
              {[
                { n: '1', bn: 'কানা দেখে লেখো', jp: 'かなをかこう', to: '/kana', done: true },
                { n: '2', bn: `${level} শব্দ শিখো`, jp: 'たんごをおぼえよう', to: `/vocabulary/${level}`, done: false },
                { n: '3', bn: 'কথোপকথন শোনো', jp: 'かいわをきこう', to: `/conversation/${level}`, done: false },
              ].map((step) => (
                <button key={step.n} onClick={() => navigate(step.to)} className="neu-btn flex w-full items-center gap-3 rounded-2xl p-3 text-left">
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold text-white', step.done ? 'bg-success' : 'bg-accent')}>{step.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold">{step.bn}</span>
                    <span className="jp subtext block text-[10px]">{step.jp}</span>
                  </span>
                  <ArrowRight size={15} className="text-accent" />
                </button>
              ))}
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-xs font-bold">
                <span className="subtext">মোট অগ্রগতি</span>
                <span className="text-success">{lessonPercent}%</span>
              </div>
              <ProgressBar value={lessonPercent} />
            </div>
          </div>
        </div>
      </NeuCard>

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard icon={Flame} value={`${progress.streak?.count || 0} দিন`} label="টানা শেখা ・ れんぞく" />
        <StatCard icon={CheckCircle2} value={`${stats.completed}/${stats.totalLessons}`} label="লেসন শেষ ・ かんりょう" tone="success" />
        <StatCard icon={Layers} value={knownCount} label="শেখা শব্দ ・ おぼえた" />
        <StatCard icon={Target} value={`${accuracy}%`} label="সঠিক উত্তর ・ せいかいりつ" tone="success" />
      </div>

      <section>
        <SectionTitle
          jp="レベル"
          bn="আগে তোমার লেভেল বাছো"
          sub="N5 বা N4 চাপলেই সেই লেভেলের শব্দের অর্থ খুলে যাবে — তারপর এক ধাপ করে এগোবে।"
        />
        <div className="grid gap-5 md:grid-cols-2">
          {['N5', 'N4'].map((lv, index) => {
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
                    <span className="flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-sm font-extrabold text-white">{index + 1}</span>
                      <span className="chip text-accent">{info.title}</span>
                    </span>
                    {selected && <span className="chip text-success"><CheckCircle2 size={13} /> নির্বাচিত</span>}
                  </div>
                  <h3 className="mt-4 text-2xl font-extrabold">{lv} শব্দ দিয়ে শুরু করো</h3>
                  <p className="subtext mt-2 text-sm leading-6">{info.text}</p>
                  <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                    <span className="chip">পাঠ {info.lessons}</span>
                    <span className="chip">{info.words.toLocaleString()}টি শব্দ</span>
                    <span className="chip jp">たんご・きょうかしょ・かな・かんじ</span>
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
        <SectionTitle jp="がくしゅうのみち" bn="ধাপে ধাপে শেখার পথ" sub="একবারে সব নয় — একটি ধাপ শেষ করে পরেরটায় যাও।" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PATH.map(({ icon: Icon, jp, bn, text, to }, index) => (
            <button key={jp} onClick={() => navigate(to(level))} className="neu group relative p-5 text-left transition hover:-translate-y-1">
              <span className="absolute right-4 top-4 text-xs font-extrabold text-accent/50">0{index + 1}</span>
              <span className="neu-inset flex h-12 w-12 items-center justify-center rounded-2xl text-accent"><Icon size={22} /></span>
              <div className="jp mt-4 text-xs font-bold text-accent">{jp}</div>
              <h3 className="mt-1 text-lg font-extrabold">{bn}</h3>
              <p className="subtext mt-1 text-sm leading-6">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-accent">শুরু করো <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </button>
          ))}
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <NeuCard className="relative overflow-hidden">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-accent/10" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="neu-inset flex h-12 w-12 items-center justify-center rounded-2xl text-accent"><Languages size={23} /></span>
              <div>
                <div className="jp text-xs font-bold text-accent">かんじをおぼえよう</div>
                <h3 className="text-xl font-extrabold">কাঞ্জি ・ মনে রাখা ও লেখা</h3>
              </div>
            </div>
            <p className="subtext mt-4 text-sm leading-7">ছবি + বাংলা অর্থ + পড়া + stroke order + নিজের হাতের লেখা — সব এক popup-এ। এক কাঞ্জি শেষ করে সরাসরি পরের কাঞ্জিতে যাও।</p>
            <div className="my-5 flex gap-2">
              {['日', '月', '火', '水', '木'].map((k) => <span key={k} className="neu-sm jp flex h-12 flex-1 items-center justify-center text-xl font-extrabold text-accent">{k}</span>)}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <NeuButton className="!bg-accent !text-white" onClick={() => navigate(`/kanji/${level}`)}><Languages size={16} /> かんじを見る</NeuButton>
              <span className="subtext text-xs">{kanjiDone}টি শেখা হয়েছে</span>
            </div>
          </div>
        </NeuCard>

        <NeuCard className="relative overflow-hidden">
          <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-success/10" />
          <div className="relative">
            <div className="flex items-center gap-3">
              <span className="neu-inset flex h-12 w-12 items-center justify-center rounded-2xl text-success"><Headphones size={23} /></span>
              <div>
                <div className="jp text-xs font-bold text-success">かいのれんしゅうちょう</div>
                <h3 className="text-xl font-extrabold">কথোপকথনের বই</h3>
              </div>
            </div>
            <p className="subtext mt-4 text-sm leading-7">Minna no Nihongo-র ২৫টি かいわ। Auto-read চালু করলে এক かいわ শেষ করে পরের かいわ-তে যাবে — পুরো বই পর্যন্ত।</p>
            <div className="neu-inset my-5 rounded-2xl p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm font-extrabold text-white">A</span>
                <span className="min-w-0 flex-1"><span className="jp block font-extrabold">はじめまして。</span><span className="subtext block text-xs">হাঝিমেমাশিতে ・ প্রথম দেখা</span></span>
                <VolumeIcon />
              </div>
            </div>
            <NeuButton className="!bg-accent !text-white" onClick={() => navigate(`/conversation/${level}`)}><Headphones size={16} /> かいわをきく ・ শোনা শুরু</NeuButton>
          </div>
        </NeuCard>
      </div>

      {lastLesson && (
        <NeuCard className="flex flex-wrap items-center gap-4">
          <div className="min-w-0 flex-1">
            <div className="jp text-xs font-bold text-accent">つづきから ・ 이어서</div>
            <h3 className="mt-1 text-lg font-extrabold">{lessonKana(lastN)} ・ <KanaText jp={lastLesson.jp} romaji={lastLesson.jr} /></h3>
            <p className="subtext text-sm">{lastLesson.jr} — {lastLesson.tb}</p>
          </div>
          <NeuButton onClick={() => navigate(`/lesson/${level}/${lastN}`)}><ArrowRight size={16} /> পড়া শুরু</NeuButton>
        </NeuCard>
      )}

      <section>
        <SectionTitle
          jp="もっと"
          bn="আরও অনুশীলন"
          sub="かいのれんしゅうちょう-এ শুনে শুনে কথা বলা শেখো — তারপর ব্যাকরণ, ফ্ল্যাশকার্ড ও কুইজ।"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: Headphones, title: 'কথোপকথনের বই', sub: 'かいわ ・ অটো-রিডিং', to: `/conversation/${level}` },
            { icon: Library, title: 'ব্যাকরণ', sub: 'ぶんぽう ・ সহজ বাংলা নোট', to: '/grammar' },
            { icon: CreditCard, title: 'ফ্ল্যাশকার্ড', sub: 'カード ・ শব্দ মনে করো', to: '/cards' },
            { icon: Shuffle, title: 'র‍্যান্ডম কুইজ', sub: 'ランダム ・ নতুন প্রশ্ন', to: `/quiz/${level}/random` },
            { icon: Trophy, title: 'মক টেস্ট', sub: 'もぎしけん ・ নিজেকে যাচাই', to: `/mock-test/${level}` },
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
          sub={`${level} ・ だい1–25か ・ প্রতিটি লেসনের সম্পূর্ণ たんご`}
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
                  <span className="chip text-accent jp">{lessonKana(lesson.n)}</span>
                  {st?.complete && <CheckCircle2 size={20} className="text-success" />}
                </div>
                <h3 className="mt-3 text-xl font-extrabold"><KanaText jp={lesson.jp} romaji={lesson.jr} /></h3>
                <div className="romaji mt-0.5">{lesson.jr}</div>
                <p className="subtext mt-2 line-clamp-2 text-sm leading-6">{lesson.tb}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold">
                  <span className="chip">たんご {lesson.v.length}</span>
                  <span className="chip">ぶんぽう {lesson.g.length}</span>
                  <span className="chip">かいわ</span>
                  <span className="chip">れんしゅう {lesson.q.length}</span>
                </div>
                {st && st.done > 0 && (
                  <div className="mt-3">
                    <ProgressBar value={(st.right / st.total) * 100} />
                    <div className="subtext mt-1.5 text-[11px]">{st.complete ? 'সম্পন্ন' : `${st.done}/${st.total} প্রশ্ন`} ・ {st.right} সঠিক</div>
                  </div>
                )}
                {!st && seen && <div className="mt-3 text-[11px] font-semibold text-success">পড়া শুরু হয়েছে ・ がくしゅうちゅう</div>}
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}

function VolumeIcon() {
  return (
    <span className="neu-btn flex h-10 w-10 shrink-0 items-center justify-center text-accent" aria-hidden="true">
      <Headphones size={17} />
    </span>
  );
}