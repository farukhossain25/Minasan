import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { KANA_STROKES } from '../data/kanaStrokes';
import { HIRAGANA, KATAKANA } from '../data/kana';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav } from '../components/LearningFlow';
import { Breadcrumbs, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import StrokePlayer from '../components/StrokePlayer';
import DrawingCanvas from '../components/DrawingCanvas';
import { cn } from '../lib/utils';

export default function Kana() {
  const [mode, setMode] = useState('h');
  const [selected, setSelected] = useState('あ');
  const { speak } = useSpeech();
  const list = mode === 'h' ? HIRAGANA : KATAKANA;
  const romaji = useMemo(() => list.find(([k]) => k === selected)?.[1] || '', [list, selected]);
  const index = list.findIndex(([k]) => k === selected);
  const strokeData = KANA_STROKES[mode][selected];

  useEffect(() => {
    if (!list.some(([kana]) => kana === selected)) setSelected(mode === 'h' ? 'あ' : 'ア');
  }, [list, mode, selected]);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setSelected(nextMode === 'h' ? 'あ' : 'ア');
  };

  const go = (delta) => {
    const safeIndex = index < 0 ? 0 : index;
    const next = (safeIndex + delta + list.length) % list.length;
    setSelected(list[next][0]);
  };

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'কানা' }]} />
      <SectionTitle
        jp="かな"
        bn="হিরাগানা / কাতাকানা ・ かきかた"
        sub="কোন stroke আগে, কোনটা পরে — লাল দাগ দেখে ধাপে ধাপে শিখো, তারপর হাতে লেখো।"
        action={(
          <div className="neu-inset flex rounded-2xl p-1">
            <button onClick={() => switchMode('h')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'h' ? 'neu-btn text-accent' : 'subtext')}>ひらがな</button>
            <button onClick={() => switchMode('k')} className={cn('rounded-xl px-4 py-2 text-sm font-extrabold jp', mode === 'k' ? 'neu-btn text-accent' : 'subtext')}>カタカナ</button>
          </div>
        )}
      />


      <NeuCard className="!p-4">
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            ['১', 'Stroke order দেখো', '«অটো» চাপলে ১ → ২ → ৩ ক্রমে আঁকা দেখাবে।'],
            ['২', 'গাইড রেখে লেখো', 'নিচের ঘরে আঙুল বা মাউস দিয়ে লেখো।'],
            ['৩', 'গাইড লুকিয়ে লেখো', 'মনে আছে কি না যাচাই করো।'],
          ].map(([n, title, text]) => (
            <div key={n} className="neu-sm flex gap-3 p-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-fill text-sm font-extrabold text-white">{n}</span>
              <span><span className="block text-sm font-extrabold">{title}</span><span className="subtext mt-0.5 block text-xs leading-5">{text}</span></span>
            </div>
          ))}
        </div>
      </NeuCard>

      <NeuCard className="!p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="font-extrabold">অক্ষর বাছো ・ もじをえらぼう</h2>
          <span className="subtext text-xs">{list.length}টি অক্ষর</span>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {list.map(([kana, ro]) => (
            <button
              key={kana}
              onClick={() => setSelected(kana)}
              aria-pressed={selected === kana}
              aria-label={`${kana} ・ ${ro}`}
              className={cn('min-h-[54px] rounded-[13px] border px-1 py-2 text-center transition', selected === kana ? 'border-accent bg-accent/10 text-accent shadow-sm' : 'border-[var(--line)] bg-[var(--surface)] hover:border-accent/40')}
            >
              <span lang="ja" className="jp block text-xl font-extrabold">{kana}</span>
              <span className="subtext block text-[10px] font-bold">{ro}</span>
            </button>
          ))}
        </div>
      </NeuCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <NeuCard>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span lang="ja" className="jp text-5xl font-extrabold text-accent">{selected}</span>
              <div>
                <div className="text-xl font-extrabold">{romaji}</div>
                <div className="subtext text-xs">{strokeData?.s.length || 0}টি stroke ・ {mode === 'h' ? 'ひらがな' : 'カタカナ'}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <NeuButton className="!min-w-[44px] !px-3" onClick={() => go(-1)} aria-label="আগের অক্ষর"><ChevronLeft size={16} /></NeuButton>
              <button className="neu-btn flex h-11 w-11 items-center justify-center text-accent" onClick={() => speak(selected)} aria-label="শোনো"><Volume2 size={18} /></button>
              <NeuButton className="!min-w-[44px] !px-3" onClick={() => go(1)} aria-label="পরের অক্ষর"><ChevronRight size={16} /></NeuButton>
            </div>
          </div>
          <StrokePlayer char={selected} data={strokeData} />
        </NeuCard>

        <NeuCard>
          <h3 className="mb-1 text-lg font-extrabold">নিজে লেখো ・ かいてみよう</h3>
          <p className="subtext mb-4 text-sm">ধাপ ১: ওপরের stroke order দেখো → ধাপ ২: গাইড রেখে লেখো → ধাপ ৩: গাইড লুকিয়ে আবার লেখো।</p>
          <DrawingCanvas guide={selected} />
        </NeuCard>
      </div>

      <FlowNav current="kana" />
    </div>
  );
}
