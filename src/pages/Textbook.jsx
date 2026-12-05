import { useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Headphones, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { lessonKana } from '../lib/japanese';
import { filterHiddenLesson, visibleLessons } from '../lib/contentVisibility';
import { cn, lessonFor, speakablePairs } from '../lib/utils';

const SECTIONS = [
  ['vocab', 'たんご', 'শব্দ'],
  ['patterns', 'ぶんけい', 'বাক্যের ধরন'],
  ['examples', 'れいぶん', 'উদাহরণ'],
  ['dialogue', 'かいわ', 'কথোপকথন'],
  ['grammar', 'ぶんぽう', 'ব্যাকরণ'],
  ['practice', 'れんしゅう', 'অনুশীলন'],
];

export default function Textbook() {
  const params = useParams();
  const { lessons: data, hiddenItems } = useContent();
  const visibleData = useMemo(() => visibleLessons(data, hiddenItems), [data, hiddenItems]);
  const navigate = useNavigate();
  const { progress, setLevel, setBookLesson } = useProgress();
  const { speak, speakSeq } = useSpeech();
  const level = params.level || progress.level;
  const lessonNo = Number(params.n || progress.book?.[level] || 1);
  const lesson = useMemo(() => filterHiddenLesson(lessonFor(visibleData, level, lessonNo), hiddenItems, level), [visibleData, level, lessonNo, hiddenItems]);
  const showRomaji = progress.script === 'romaji';

  useEffect(() => {
    if (params.level && params.level !== progress.level) setLevel(params.level);
    if (lesson) setBookLesson(level, lesson.n);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, lessonNo]);

  const items = useMemo(() => {
    if (!lesson) return [];
    const list = [];
    lesson.v.forEach((w, i) => list.push(...speakablePairs(w[0], w[3], `v${i}`)));
    lesson.g.forEach((g, i) => list.push(...speakablePairs(g[0], g[3], `p${i}`)));
    lesson.s.forEach((s, i) => list.push(...speakablePairs(s[0], s[2], `e${i}`)));
    lesson.d.forEach((d, i) => list.push(...speakablePairs(d[0], d[2], `d${i}`)));
    lesson.g.forEach((g, i) => list.push({ t: g[1], lang: 'bn', el: `g${i}` }));
    return list;
  }, [lesson]);

  if (!lesson) {
    return <NeuCard className="text-center">ぺーじがありません ・ পাতাটি নেই। <NeuButton className="ml-3" onClick={() => navigate('/textbook')}>きょうかしょ</NeuButton></NeuCard>;
  }

  const bookName = level === 'N5' ? 'みんなの日本語 しょきゅう Ⅰ' : 'みんなの日本語 しょきゅう Ⅱ';

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'টেক্সটবুক', to: '/textbook' }, { label: `${level} ・ ${lessonKana(lesson.n)}` }]} />
      <SectionTitle
        jp="きょうかしょ"
        bn="টেক্সটবুক ・ きょうかしょ"
        sub="Minna no Nihongo-র মতো পাতা ・ বইয়ের ক্রমে অটো-রিডিং"
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="neu-inset flex rounded-2xl p-1">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => navigate(`/textbook/${lv}/${lv === level ? lesson.n : 1}`)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />


      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {visibleData[level].map((l) => (
          <button key={l.n} onClick={() => navigate(`/textbook/${level}/${l.n}`)} className={cn('neu-btn shrink-0 px-3.5 py-2 text-xs font-extrabold jp', l.n === lesson.n && 'pressed text-accent')}>{lessonKana(l.n)}</button>
        ))}
      </div>

      <nav className="no-scrollbar flex gap-2 overflow-x-auto rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-2" aria-label="বইয়ের অংশ">
        {SECTIONS.map(([id, jp, bn]) => (
          <a key={id} href={`#${id}`} className="neu-btn inline-flex min-h-[44px] shrink-0 items-center gap-1.5 px-3.5 text-xs font-extrabold">
            <span className="jp">{jp}</span><span className="subtext font-semibold">{bn}</span>
          </a>
        ))}
      </nav>

      <NeuCard className="!p-5 md:!p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-4">
          <span className="jp text-sm font-bold">{bookName}</span>
          <span className="jp text-lg font-extrabold text-accent">{lessonKana(lesson.n)}</span>
        </div>
        <div className="py-6 text-center">
          <div className="subtext text-xs jp">{lessonKana(lesson.n)}</div>
          <h2 className="mt-1 text-2xl font-extrabold md:text-3xl"><KanaText jp={lesson.jp} romaji={lesson.jr} /></h2>
          <div className="romaji mt-1">{lesson.jr}</div>
          <p className="subtext mt-2 text-sm">{lesson.tb}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section id="vocab" className="scroll-mt-28">
            <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">1</span><span className="jp">たんご</span><span className="subtext text-xs font-normal">・ {lesson.v.length} শব্দ</span></h2>
            <div className="neu-inset rounded-[22px] p-2">
              {lesson.v.map((w, i) => (
                <button key={i} data-seq={`v${i}`} onClick={() => speak(w[0])} className="flex w-full items-baseline gap-3 rounded-2xl px-3 py-2.5 text-left transition hover:bg-accent/5">
                  <span className="w-6 shrink-0 text-[11px] font-bold text-accent">{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className={cn('block font-extrabold wrap-anywhere', showRomaji ? '' : 'jp')}>{showRomaji ? w[1] : <KanaText jp={w[0]} romaji={w[1]} />}</span>
                    <span className="subtext block text-xs wrap-anywhere">{showRomaji ? <KanaText jp={w[0]} romaji={w[1]} /> : w[1]}</span>
                  </span>
                  <span className="min-w-0 flex-1 text-sm font-semibold text-success wrap-anywhere">{w[3]}</span>
                </button>
              ))}
            </div>
            <NeuButton className="mt-3 w-full" onClick={() => speakSeq(lesson.v.flatMap((w, i) => speakablePairs(w[0], w[3], `v${i}`)))}><Volume2 size={16} /> たんご + বাংলা অর্থ শোনো</NeuButton>
          </section>

          <div className="space-y-6">
            <section id="patterns" className="scroll-mt-28">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">2</span><span className="jp">ぶんけい</span><span className="subtext text-xs font-normal">・ বাক্যের ধরন</span></h2>
              <div className="space-y-3">
                {lesson.g.map((g, i) => (
                  <div key={i} data-seq={`p${i}`} className="neu-sm p-4">
                    <div className="font-bold">{i + 1}. <KanaText jp={g[0]} romaji={g[4]} /></div>
                    <div className="romaji mt-1">{g[4]}</div>
                    <p className="subtext mt-1 text-sm">{g[3]}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="examples" className="scroll-mt-28">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">3</span><span className="jp">れいぶん</span><span className="subtext text-xs font-normal">・ উদাহরণ</span></h2>
              <div className="space-y-3">
                {lesson.s.map((s, i) => (
                  <div key={i} data-seq={`e${i}`} className="neu-sm p-4">
                    <button className="flex min-h-[44px] items-center text-left font-bold wrap-anywhere" onClick={() => speak(s[0])}>▶ <KanaText jp={s[0]} romaji={s[3]} /></button>
                    <div className="romaji mt-1">{s[3]}</div>
                    <p className="mt-1 text-sm">{s[2]}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="dialogue" className="scroll-mt-28">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">4</span><span className="jp">かいわ</span><span className="subtext text-xs font-normal">・ কথোপকথন</span></h2>
              <div className="space-y-3">
                {lesson.d.map((d, i) => (
                  <div key={i} data-seq={`d${i}`} className="neu-sm flex items-start gap-3 p-4">
                    <span className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white', i % 2 === 0 ? 'bg-accent-fill' : 'bg-success-fill')}>{i % 2 === 0 ? 'A' : 'B'}</span>
                    <div className="min-w-0 flex-1">
                      <div className="font-bold wrap-anywhere"><KanaText jp={d[0]} romaji={d[1]} /></div>
                      <div className="romaji mt-1">{d[1]}</div>
                      <p className="mt-1 text-sm">{d[2]}</p>
                    </div>
                    <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(d[0])} aria-label="শোনো"><Volume2 size={15} /></button>
                  </div>
                ))}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <NeuButton className="w-full" onClick={() => speakSeq(lesson.d.flatMap((d, i) => speakablePairs(d[0], d[2], `d${i}`)))}><Headphones size={16} /> かいわ শোনো (বাংলা অর্থসহ)</NeuButton>
                <NeuButton className="w-full" onClick={() => navigate(`/conversation/${level}`)}>かいのれんしゅうちょう ・ কথোপকথনের বই</NeuButton>
              </div>
            </section>

            <section id="grammar" className="scroll-mt-28">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">5</span><span className="jp">ぶんぽう</span><span className="subtext text-xs font-normal">・ ব্যাকরণ</span></h2>
              <div className="space-y-3">
                {lesson.g.map((g, i) => (
                  <div key={i} data-seq={`g${i}`} className="neu-sm p-4 text-sm leading-7"><b><KanaText jp={g[0]} romaji={g[4]} /></b> — {g[1]}</div>
                ))}
              </div>
            </section>

            <section id="practice" className="scroll-mt-28">
              <h2 className="mb-3 flex items-center gap-2 text-lg font-extrabold"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-fill text-sm text-white">6</span><span className="jp">れんしゅう</span><span className="subtext text-xs font-normal">・ অনুশীলন</span></h2>
              <NeuCard className="!p-4">
                <p className="subtext text-sm">এই লেসনের れんしゅう (Quiz) দিয়ে নিজেকে যাচাই করো। ৮০%+ পেলে পরের লেসনে যাও।</p>
                <NeuButton className="mt-3" onClick={() => navigate(`/lesson/${level}/${lesson.n}`)}>れんしゅうへ ・ কুইজ দাও</NeuButton>
              </NeuCard>
            </section>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-center gap-3 border-t border-[var(--line)] pt-5">
          <NeuButton className="!bg-accent-fill !text-white" onClick={() => speakSeq(items)}><Headphones size={17} /> পুরো পাতা অটো-রিডিং</NeuButton>
          <NeuButton onClick={() => navigate(`/lesson/${level}/${lesson.n}`)}>れんしゅう (Quiz) ›</NeuButton>
        </div>
        <div className="subtext mt-4 flex items-center justify-between text-[11px]">
          <span>Minna no Nihongo ・ {level === 'N5' ? 'しょきゅうⅠ' : 'しょきゅうⅡ'} ・ {lessonKana(lesson.n)}</span>
          <span>— {level === 'N5' ? lesson.n : lesson.n + 25} —</span>
        </div>
      </NeuCard>

      <div className="flex justify-between gap-3">
        {lesson.n > 1 ? <NeuButton onClick={() => navigate(`/textbook/${level}/${lesson.n - 1}`)}><ChevronLeft size={17} /> {lessonKana(lesson.n - 1)}</NeuButton> : <span />}
        {lesson.n < 25 && <NeuButton onClick={() => navigate(`/textbook/${level}/${lesson.n + 1}`)}>{lessonKana(lesson.n + 1)} <ChevronRight size={17} /></NeuButton>}
      </div>

      <FlowNav level={level} current="textbook" />
    </div>
  );
}
