import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, Headphones, MessagesSquare, Play, Square, Volume2, VolumeX } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { conversationItems } from '../lib/conversation';
import { visibleLessons } from '../lib/contentVisibility';
import { lessonKana } from '../lib/japanese';
import { cn } from '../lib/utils';


function focusLine(el) {
  document.querySelectorAll('.reading').forEach((node) => node.classList.remove('reading'));
  if (!el) return;
  const node = document.querySelector(`[data-seq="${el}"]`);
  if (node) {
    node.classList.add('reading');
    try { node.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch { /* ignore */ }
  }
}

export default function ConversationBook() {
  const { level: levelParam } = useParams();
  const { lessons: data, hiddenItems } = useContent();
  const visibleData = useMemo(() => visibleLessons(data, hiddenItems), [data, hiddenItems]);
  const navigate = useNavigate();
  const { progress, setLevel, setAutoRead, toggleScript } = useProgress();
  const { speak, speakSeq, stop, player } = useSpeech();
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const [lessonNo, setLessonNo] = useState(1);
  const [audioBangla, setAudioBangla] = useState(true);
  const [showBangla, setShowBangla] = useState(true);
  const [bookMode, setBookMode] = useState(false);
  const [finishedBook, setFinishedBook] = useState(false);
  const bookModeRef = useRef(false);
  const autoAdvanceRef = useRef(false);
  const wasPlayingRef = useRef(false);
  const lessonItems = useMemo(() => visibleData[level] || [], [visibleData, level]);
  const lessonIndex = Math.max(0, lessonItems.findIndex((item) => Number(item.n) === Number(lessonNo)));
  const lesson = lessonItems[lessonIndex] || lessonItems[0];
  const showRomaji = progress.script === 'romaji';

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
  }, [level, progress.level, setLevel]);

  useEffect(() => {
    setLessonNo(1);
    bookModeRef.current = false;
    autoAdvanceRef.current = false;
    wasPlayingRef.current = false;
    setBookMode(false);
    setFinishedBook(false);
  }, [level]);

  const start = useCallback((all = false) => {
    bookModeRef.current = all;
    autoAdvanceRef.current = Boolean(progress.autoRead) && !all;
    setFinishedBook(false);
    setBookMode(all);
    const items = conversationItems({ data: visibleData, level, lessonNo, all, withBangla: audioBangla });
    speakSeq(items, (item) => {
      if (all && item.lesson) setLessonNo(item.lesson);
      setTimeout(() => focusLine(item.el), all ? 160 : 80);
    });
  }, [audioBangla, level, lessonNo, progress.autoRead, speakSeq, visibleData]);

  useEffect(() => {
    if (!progress.autoRead || bookModeRef.current) return undefined;
    const timer = setTimeout(() => start(false), 450);
    return () => clearTimeout(timer);
  }, [progress.autoRead, level, lessonNo, audioBangla, start]);

  useEffect(() => {
    if (!bookMode || player.visible) return undefined;
    const timer = setTimeout(() => {
      bookModeRef.current = false;
      setBookMode(false);
    }, 350);
    return () => clearTimeout(timer);
  }, [bookMode, player.visible]);

  // Auto-read walks through the whole Minna no Nihongo conversation book:
  // when one lesson finishes, the next lesson opens and starts automatically.
  useEffect(() => {
    if (player.visible) {
      wasPlayingRef.current = true;
      return undefined;
    }
    if (!wasPlayingRef.current) return undefined;
    wasPlayingRef.current = false;
    if (!autoAdvanceRef.current || bookModeRef.current || !progress.autoRead) return undefined;
    if (lessonIndex >= lessonItems.length - 1) {
      autoAdvanceRef.current = false;
      setFinishedBook(true);
      return undefined;
    }
    const timer = setTimeout(() => setLessonNo(lessonItems[lessonIndex + 1].n), 800);
    return () => clearTimeout(timer);
  }, [player.visible, progress.autoRead, lessonIndex, lessonItems]);

  const chooseLesson = (n) => {
    stop();
    bookModeRef.current = false;
    autoAdvanceRef.current = false;
    setBookMode(false);
    setFinishedBook(false);
    setLessonNo(n);
  };

  const toggleAutoRead = () => {
    const next = !progress.autoRead;
    setAutoRead(next);
    if (!next) {
      stop();
      bookModeRef.current = false;
      autoAdvanceRef.current = false;
      setBookMode(false);
    }
  };

  const stopListening = () => {
    stop();
    bookModeRef.current = false;
    autoAdvanceRef.current = false;
    setBookMode(false);
    setFinishedBook(false);
  };

  const changeLevel = (nextLevel) => {
    stopListening();
    setLevel(nextLevel);
    navigate(`/conversation/${nextLevel}`);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'কথোপকথন', to: `/conversation/${level}` }, { label: `${level} ・ ${lessonKana(lessonNo)}` }]} />
      <SectionTitle
        jp="かいのれんしゅうちょう"
        bn="কথোপকথনের বই ・ かいわ"
        sub={`Minna no Nihongo-র ${level === 'N5' ? 'しょきゅうⅠ' : 'しょきゅうⅡ'} ・ ${lessonItems.length.toLocaleString('bn-BD')}টি かいわ ・ かな + Romaji + বাংলা`}
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <NeuButton onClick={() => navigate(`/textbook/${level}/${lessonNo}`)}><BookOpen size={16} /> きょうかしょ</NeuButton>
            <div className="flex flex-wrap gap-1 rounded-2xl">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => changeLevel(lv)} className={cn('neu-btn rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px]', level === lv && 'pressed text-accent')}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />

      <NeuCard className="!p-4">
        <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
          <button onClick={toggleAutoRead} className="option-btn flex items-center gap-4 p-4 text-left">
            <span className={cn('neu-inset flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl', progress.autoRead ? 'text-success' : 'text-accent')}>
              {progress.autoRead ? <Volume2 size={23} /> : <VolumeX size={23} />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-extrabold">Auto-read {progress.autoRead ? 'চালু আছে' : 'বন্ধ আছে'}</span>
              <span className="subtext mt-0.5 block text-xs leading-5">
                {progress.autoRead ? 'এক かいわ শেষ হলে পরের かいわ নিজে থেকে শুরু হবে — পুরো বই পর্যন্ত।' : 'চালু করলে এই বইয়ের শুরু থেকে শেষ পর্যন্ত かいわ অটোমেটিক শোনা যাবে।'}
              </span>
            </span>
            <span className={cn('relative h-8 w-14 shrink-0 rounded-full transition', progress.autoRead ? 'bg-success' : 'neu-inset')}>
              <span className={cn('absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all', progress.autoRead ? 'left-7' : 'left-1')} />
            </span>
          </button>

          <div className="neu-sm flex flex-wrap items-center gap-2 p-4">
            <NeuButton className="!bg-accent-fill !text-white" onClick={() => start(false)}><Play size={16} /> এই かいわ শোনো</NeuButton>
            <NeuButton onClick={() => start(true)}><Headphones size={16} /> পুরো {level} বই</NeuButton>
            <NeuButton onClick={stopListening}><Square size={15} /> থামাও</NeuButton>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <button onClick={() => setAudioBangla((value) => !value)} className={cn('neu-btn px-3.5 py-2 text-xs font-extrabold', audioBangla && 'pressed text-accent')}>
            {audioBangla ? '✅' : '⬜'} অডিওতে বাংলা অর্থ
          </button>
          <button onClick={() => setShowBangla((value) => !value)} className={cn('neu-btn px-3.5 py-2 text-xs font-extrabold', showBangla && 'pressed text-accent')}>
            {showBangla ? '✅' : '⬜'} বাংলা অর্থ দেখাও
          </button>
          <NeuButton onClick={toggleScript}>{showRomaji ? 'あ にほんご' : 'Aa Romaji'}</NeuButton>
          {bookMode && <span className="chip text-success">পুরো বই চলছে ・ れんぞくさいせいちゅう</span>}
          {progress.autoRead && !bookMode && <span className="chip text-success">Auto-next ・ つぎのかいわへ</span>}
        </div>

        <p className="subtext mt-3 text-xs leading-6">
          ধাপ ১: Auto-read চালু করো → ধাপ ২: লেসন বাছো → ধাপ ৩: A/B লাইন শুনে শুনে জোরে বলো। Auto-read চালু থাকলে এক かいわ শেষে পরের かいわ; «পুরো বই» চাপলে ২৫টি かいわ একের পর এক শোনা যাবে।
        </p>
      </NeuCard>

      {finishedBook && !player.visible && (
        <NeuCard className="flex flex-wrap items-center gap-4 !border !border-success/20 !p-4">
          <span className="neu-inset flex h-12 w-12 items-center justify-center rounded-2xl text-success"><Volume2 size={22} /></span>
          <div className="min-w-0 flex-1">
            <div className="font-extrabold">{level} কথোপকথনের বইয়ের Auto-read শেষ 🎉</div>
            <p className="subtext text-xs">২৫টি かいわ শোনা হয়েছে। এখন shadowing করো অথবা কুইজ দিয়ে নিজেকে যাচাই করো।</p>
          </div>
          <NeuButton className="!bg-accent-fill !text-white" onClick={() => navigate(`/quiz/${level}`)}>クイズへ ・ কুইজ</NeuButton>
        </NeuCard>
      )}

      {player.visible && (
        <NeuCard className="flex flex-wrap items-center gap-3 !p-4">
          <span className="neu-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-success"><Volume2 size={18} /></span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-accent">এখন শোনা যাচ্ছে ・ さいせいちゅう {player.index + 1}/{player.total}</div>
            <div className="truncate text-sm font-bold">{player.text}</div>
          </div>
        </NeuCard>
      )}

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <NeuCard className="!p-4">
          <h2 className="mb-3 font-extrabold">লেসন বাছো ・ かをえらぼう</h2>
          <div className="no-scrollbar grid grid-cols-5 gap-2 lg:max-h-[680px] lg:grid-cols-1 lg:overflow-y-auto lg:pr-1">
            {lessonItems.map((item) => (
              <button
                key={item.n}
                onClick={() => chooseLesson(item.n)}
                className={cn(
                  'neu-btn min-w-0 min-h-[44px] rounded-2xl px-2 py-2.5 text-center text-xs font-extrabold lg:flex lg:items-center lg:gap-3 lg:px-3 lg:text-left',
                  item.n === lessonNo && 'pressed text-accent',
                )}
              >
                <span className="jp min-w-0 max-w-full truncate">{lessonKana(item.n)}</span>
                <span className="hidden truncate lg:block">{item.jp}</span>
              </button>
            ))}
          </div>
        </NeuCard>

        <NeuCard className="!p-5 md:!p-7">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
            <div>
              <div className="jp text-sm font-bold text-accent">{lesson ? lessonKana(lesson.n) : '—'} ・ {level}</div>
              <h2 className="mt-1 text-2xl font-extrabold">{lesson ? <KanaText jp={lesson.jp} romaji={lesson.jr} /> : 'কথোপকথন নেই'}</h2>
              <div className="romaji mt-1">{lesson?.jr}</div>
              <p className="subtext mt-2 text-sm">{lesson?.tb}</p>
            </div>
            <button className="neu-btn flex h-12 w-12 shrink-0 items-center justify-center text-accent" onClick={() => start(false)} aria-label="হেডফোনে এই かいわ শোনো">
              <Headphones size={21} />
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {!lesson && <p className="subtext py-8 text-center text-sm">এই লেভেলে কোনো কথোপকথন নেই। অ্যাডমিন প্যানেল থেকে লেসন যোগ করো।</p>}
          {lesson?.d.map((line, index) => (
              <div key={index} data-seq={`d${index}`} className="neu-sm flex items-start gap-3 p-4 transition">
                <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-extrabold text-white', index % 2 === 0 ? 'bg-accent-fill' : 'bg-success-fill')}>
                  {index % 2 === 0 ? 'A' : 'B'}
                </span>
                <button className="option-btn min-w-0 flex-1 px-3 py-2 text-left" onClick={() => speak(line[0])}>
                  <span className="block text-lg font-extrabold leading-8 wrap-anywhere"><KanaText jp={line[0]} romaji={line[1]} /></span>
                  {showRomaji && <span className="romaji mt-1 block">{line[1]}</span>}
                  {showBangla && <span className="mt-1.5 block text-sm font-semibold text-success wrap-anywhere">{line[2]}</span>}
                </button>
                <button className="neu-btn flex h-11 w-11 shrink-0 items-center justify-center text-accent" onClick={() => speak(line[0])} aria-label="শোনো">
                  <Volume2 size={17} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-[var(--line)] pt-5">
            <NeuButton onClick={() => chooseLesson(lessonItems[lessonIndex - 1]?.n)} disabled={lessonIndex <= 0}><ChevronLeft size={17} /> আগের かいわ</NeuButton>
            <NeuButton className="!bg-accent-fill !text-white" onClick={() => start(false)}><Headphones size={16} /> আবার শোনো</NeuButton>
            <NeuButton onClick={() => chooseLesson(lessonItems[lessonIndex + 1]?.n)} disabled={lessonIndex < 0 || lessonIndex >= lessonItems.length - 1}>পরের かいわ <ChevronRight size={17} /></NeuButton>
          </div>
        </NeuCard>
      </div>

      <NeuCard className="flex flex-wrap items-center gap-4 !p-4">
        <MessagesSquare className="shrink-0 text-accent" size={24} />
        <div className="min-w-0 flex-1">
          <div className="font-extrabold">Shadowing অনুশীলন</div>
          <p className="subtext text-xs leading-6">প্রথমে «অডিওতে বাংলা অর্থ» রেখে শোনো, তারপর বন্ধ করে শুধু জাপানি শোনো ও A/B-র ভূমিকায় জোরে বলো।</p>
        </div>
      </NeuCard>
    </div>
  );
}
