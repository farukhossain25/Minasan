import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, Volume2 } from 'lucide-react';
import { KANJI } from '../data/kanji';
import { KANJI_STROKES } from '../data/kanjiStrokes';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { FlowNav, FlowStepper } from '../components/LearningFlow';
import { NeuButton, NeuCard, SectionTitle } from '../components/ui';
import StrokePlayer from '../components/StrokePlayer';
import DrawingCanvas from '../components/DrawingCanvas';
import { cn, lessonList } from '../lib/utils';

const data = { N5, N4 };

export default function Kanji() {
  const { level: levelParam } = useParams();
  const navigate = useNavigate();
  const { progress, setLevel } = useProgress();
  const { speak } = useSpeech();
  const level = ['N5', 'N4'].includes(levelParam) ? levelParam : progress.level;
  const list = KANJI[level];
  const [selected, setSelected] = useState(list[0].k);
  const [query, setQuery] = useState('');
  const current = list.find((x) => x.k === selected) || list[0];
  const index = list.findIndex((x) => x.k === current.k);

  useEffect(() => {
    if (progress.level !== level) setLevel(level);
    setSelected(KANJI[level][0].k);
    setQuery('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter((x) => `${x.k} ${x.bn} ${x.kun.join(' ')} ${x.on.join(' ')}`.toLowerCase().includes(q));
  }, [list, query]);

  const examples = useMemo(() => {
    const out = [];
    lessonList(data, level).forEach((lesson) => {
      lesson.v.forEach((w) => {
        if (w[0].includes(current.k) && out.length < 6) out.push({ w, lesson: lesson.n });
      });
    });
    return out;
  }, [level, current]);

  const go = (delta) => setSelected(list[(index + delta + list.length) % list.length].k);
  const chooseLevel = (nextLevel) => {
    setLevel(nextLevel);
    setSelected(KANJI[nextLevel][0].k);
    navigate(`/kanji/${nextLevel}`);
  };

  return (
    <div className="space-y-5">
      <SectionTitle
        jp="漢字"
        bn="কাঞ্জি ・ 漢字の書き方"
        sub={`${level}-এর ${list.length}টি কাঞ্জি — বাংলা অর্থ, পড়া, stroke order ও হাতে লেখার অনুশীলন`}
        action={(
          <div className="neu-inset flex rounded-2xl p-1">
            {['N5', 'N4'].map((lv) => (
              <button key={lv} onClick={() => chooseLevel(lv)} className={cn('rounded-xl px-4 py-2 text-xs font-extrabold', level === lv ? 'neu-btn text-accent' : 'subtext')}>{lv}</button>
            ))}
          </div>
        )}
      />

      <FlowStepper level={level} current="kanji" />

      <NeuCard className="!p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="neu-inset flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-4 py-3">
            <Search size={18} className="subtext" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="কাঞ্জি, বাংলা অর্থ বা পড়া দিয়ে খোঁজো…" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
          </div>
          <span className="subtext text-xs">{filtered.length}টি কাঞ্জি</span>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12">
          {filtered.map((x) => (
            <button key={x.k} onClick={() => setSelected(x.k)} className={cn('rounded-2xl px-1 py-2.5 text-center transition', selected === x.k ? 'neu-inset text-accent' : 'neu-btn')}>
              <span className="jp block text-xl font-extrabold">{x.k}</span>
              <span className="subtext block text-[9px] leading-tight">{x.stroke}画</span>
            </button>
          ))}
        </div>
        {filtered.length === 0 && <p className="subtext py-4 text-center text-sm">কিছু পাওয়া যায়নি</p>}
      </NeuCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <NeuCard>
          <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-center gap-4">
              <span className="jp text-6xl font-extrabold text-accent">{current.k}</span>
              <div>
                <div className="text-xl font-extrabold">{current.bn}</div>
                <div className="subtext text-xs">{current.stroke}টি stroke ・ {level}</div>
              </div>
            </div>
            <div className="flex gap-2">
              <NeuButton className="!px-3" onClick={() => go(-1)} aria-label="আগের কাঞ্জি"><ChevronLeft size={16} /></NeuButton>
              <button className="neu-btn flex h-11 w-11 items-center justify-center text-accent" onClick={() => speak(current.k)} aria-label="শোনো"><Volume2 size={18} /></button>
              <NeuButton className="!px-3" onClick={() => go(1)} aria-label="পরের কাঞ্জি"><ChevronRight size={16} /></NeuButton>
            </div>
          </div>
          <div className="mb-4 grid grid-cols-2 gap-3">
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">訓読み ・ কুন-য়োমি</div>
              <div className="jp mt-1 font-bold wrap-anywhere">{current.kun.length ? current.kun.join('、') : '—'}</div>
            </div>
            <div className="neu-inset rounded-2xl p-3">
              <div className="subtext text-[11px]">音読み ・ অন-য়োমি</div>
              <div className="jp mt-1 font-bold wrap-anywhere">{current.on.length ? current.on.join('、') : '—'}</div>
            </div>
          </div>
          <StrokePlayer char={current.k} data={KANJI_STROKES[current.k]} />
        </NeuCard>

        <div className="space-y-5">
          <NeuCard>
            <h3 className="mb-1 text-lg font-extrabold">নিজে লেখো ・ 書いてみよう</h3>
            <p className="subtext mb-4 text-sm">Stroke order মিলিয়ে গাইডের ওপর দিয়ে লেখো, তারপর গাইড লুকিয়ে আবার চেষ্টা করো।</p>
            <DrawingCanvas guide={current.k} />
          </NeuCard>
          <NeuCard>
            <h3 className="mb-3 font-extrabold">শব্দের ভিতরে ・ 単語</h3>
            {examples.length === 0 && <p className="subtext text-sm">এই লেভেলে এই কাঞ্জির শব্দ নেই।</p>}
            <div className="space-y-2">
              {examples.map(({ w, lesson }, i) => (
                <button key={`${w[0]}-${lesson}-${i}`} onClick={() => speak(w[0])} className="neu-sm flex w-full items-center gap-3 p-3 text-left">
                  <span className="jp font-extrabold">{w[0]}</span>
                  <span className="min-w-0 flex-1">
                    <span className="romaji block">{w[1]}</span>
                    <span className="block text-sm font-semibold text-success">{w[3]}</span>
                  </span>
                  <span className="subtext text-[11px]">第{lesson}課</span>
                </button>
              ))}
            </div>
          </NeuCard>
        </div>
      </div>

      <FlowNav level={level} current="kanji" />
    </div>
  );
}
