import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Volume2 } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { isContentHidden } from '../lib/contentVisibility';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import KanaText, { KanjiToggle } from '../components/KanaText';
import { Breadcrumbs, EmptyState, NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { lessonKana } from '../lib/japanese';


export default function Grammar() {
  const navigate = useNavigate();
  const { lessons: data, hiddenItems } = useContent();
  const { progress, setLevel } = useProgress();
  const { speak } = useSpeech();
  const [query, setQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(18);
  const level = progress.level;

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data[level].flatMap((lesson) => lesson.g.map((g, i) => ({ g, lesson, i }))).filter(({ g, lesson, i }) => {
      if (isContentHidden(hiddenItems, level, lesson.n, 'grammar', i)) return false;
      if (!q) return true;
      return `${g[0]} ${g[1]} ${g[2]} ${g[4]} ${lesson.jp}`.toLowerCase().includes(q);
    });
  }, [level, query, hiddenItems, data]);

  useEffect(() => setVisibleCount(18), [level, query]);
  const visibleItems = items.slice(0, visibleCount);

  return (
    <div className="space-y-5">
      <Breadcrumbs items={[{ label: 'হোম', to: '/' }, { label: 'ব্যাকরণ' }]} />
      <SectionTitle
        jp="ぶんぽう"
        bn="ব্যাকরণ ・ ぶんぽうノート"
        sub="সহজ বাংলায় প্রতিটি ぶんけい, れいぶん ও উচ্চারণসহ"
        action={(
          <div className="flex flex-wrap gap-2">
            <KanjiToggle />
            <div className="flex flex-wrap gap-1 rounded-2xl">
              {['N5', 'N4'].map((lv) => (
                <button key={lv} onClick={() => setLevel(lv)} className={`neu-btn rounded-xl px-4 py-2 text-xs font-extrabold min-h-[44px] min-w-[44px] ${level === lv ? 'pressed text-accent' : ''}`}>{lv}</button>
              ))}
            </div>
          </div>
        )}
      />
      <NeuCard className="!p-4">
        <div className="neu-inset flex items-center gap-2 rounded-2xl px-4 py-1">
          <Search size={18} className="subtext" />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ぶんぽう বা বাংলা দিয়ে খোঁজো…" aria-label="ব্যাকরণ খুঁজুন" autoComplete="off" className="min-h-[44px] min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]" />
        </div>
      </NeuCard>
      {items.length === 0 && <EmptyState text="কিছু পাওয়া যায়নি ・ みつかりません" />}
      <div className="grid gap-4 lg:grid-cols-2">
        {visibleItems.map(({ g, lesson, i }) => (
          <NeuCard key={`${lesson.n}-${i}`} className="!p-5">
            <button className="option-btn inline-flex min-h-[44px] items-center px-3 text-left text-xs font-bold text-accent jp" onClick={() => navigate(`/lesson/${level}/${lesson.n}`)}>{lessonKana(lesson.n)} ・ <KanaText jp={lesson.jp} romaji={lesson.jr} /> ›</button>
            <div className="mt-2 text-lg font-extrabold"><KanaText jp={g[0]} romaji={g[4]} /></div>
            <div className="romaji mt-1">{g[4]}</div>
            <div className="neu-inset mt-3 rounded-2xl p-3 text-sm leading-7">💡 {g[1]}</div>
            <div className="neu-sm mt-3 p-3">
              <button className="option-btn min-h-[44px] px-3 text-left text-sm font-bold wrap-anywhere" onClick={() => speak(g[2])}>▶ 🔊 <KanaText jp={g[2]} romaji={g[5]} /></button>
              <div className="romaji mt-1">{g[5]}</div>
              <p className="subtext mt-1 text-sm">{g[3]}</p>
            </div>
          </NeuCard>
        ))}
      </div>
      {visibleCount < items.length && (
        <div className="flex flex-col items-center gap-2">
          <NeuButton onClick={() => setVisibleCount((count) => Math.min(items.length, count + 18))}>আরও ব্যাকরণ দেখো</NeuButton>
          <span className="subtext text-xs">{Math.min(visibleCount, items.length).toLocaleString('bn-BD')} / {items.length.toLocaleString('bn-BD')}টি দেখানো হচ্ছে</span>
        </div>
      )}
    </div>
  );
}
