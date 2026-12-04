import { useMemo, useState } from 'react';
import { Search, Star, Volume2 } from 'lucide-react';
import { N5, N4 } from '../data/lessons';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { NeuButton, NeuCard, SectionTitle } from '../components/ui';
import { allWords, cn, wordKey } from '../lib/utils';

const WORDS = allWords({ N5, N4 });

export default function Vocabulary() {
  const { progress, toggleFav, toggleScript } = useProgress();
  const { speak } = useSpeech();
  const [query, setQuery] = useState('');
  const [favOnly, setFavOnly] = useState(false);
  const [level, setLevel] = useState('all');
  const showRomaji = progress.script === 'romaji';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return WORDS.filter(({ word, level: lv }) => {
      if (level !== 'all' && lv !== level) return false;
      if (favOnly && !progress.fav[wordKey(lv, word)]) return false;
      if (!q) return true;
      return word.join(' ').toLowerCase().includes(q);
    });
  }, [query, favOnly, level, progress.fav]);

  const groups = useMemo(() => {
    const map = {};
    filtered.forEach((item) => {
      let letter = item.word[1].charAt(0).toUpperCase();
      if (!/[A-Z]/.test(letter)) letter = '#';
      (map[letter] ||= []).push(item);
    });
    return Object.entries(map).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  const letters = groups.map(([letter]) => letter);

  return (
    <div className="space-y-5">
      <SectionTitle
        jp="単語"
        bn="শব্দভান্ডার ・ 単語帳"
        sub={`মোট ${WORDS.length.toLocaleString()}টি অনন্য শব্দ ・検索 / খোঁজো`}
        action={<NeuButton onClick={toggleScript}>{showRomaji ? 'あ 日本語' : 'Aa Romaji'}</NeuButton>}
      />

      <NeuCard className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="neu-inset flex min-w-0 flex-1 items-center gap-2 rounded-2xl px-4 py-3">
            <Search size={18} className="subtext shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="শব্দ, Romaji বা বাংলা অর্থ লেখো…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--muted)]"
            />
          </div>
          <div className="neu-inset flex rounded-2xl p-1">
            {['all', 'N5', 'N4'].map((lv) => (
              <button key={lv} onClick={() => setLevel(lv)} className={cn('rounded-xl px-3.5 py-2 text-xs font-extrabold', level === lv ? 'neu-btn text-accent' : 'subtext')}>
                {lv === 'all' ? 'সব' : lv}
              </button>
            ))}
          </div>
          <NeuButton active={favOnly} onClick={() => setFavOnly((v) => !v)} className={favOnly ? 'text-accent' : ''}>
            <Star size={16} fill={favOnly ? 'currentColor' : 'none'} /> প্রিয়
          </NeuButton>
        </div>
      </NeuCard>

      {!query && !favOnly && (
        <div className="neu-sm sticky top-[92px] z-30 flex flex-wrap gap-1.5 p-2 md:top-[104px]">
          {letters.map((letter) => (
            <button
              key={letter}
              onClick={() => document.getElementById(`letter-${letter}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
              className="neu-btn flex h-9 w-9 items-center justify-center text-xs font-extrabold"
            >
              {letter}
            </button>
          ))}
        </div>
      )}

      {groups.length === 0 && <NeuCard className="text-center subtext">কিছু পাওয়া যায়নি ・ 見つかりません</NeuCard>}

      {groups.map(([letter, items]) => (
        <section key={letter} id={`letter-${letter}`} className="scroll-mt-40">
          <div className="mb-3 flex items-baseline gap-2">
            <h3 className="text-xl font-extrabold text-accent">{letter}</h3>
            <span className="subtext text-xs">{items.length} শব্দ</span>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {items.map(({ word, level: lv, lesson }) => {
              const key = wordKey(lv, word);
              const fav = Boolean(progress.fav[key]);
              return (
                <div key={key} className="neu-sm flex items-center gap-3 p-3.5">
                  <button className="min-w-0 flex-1 text-left" onClick={() => speak(word[0])}>
                    <div className={cn('text-lg font-extrabold wrap-anywhere', showRomaji ? '' : 'jp')}>{showRomaji ? word[1] : word[0]}</div>
                    <div className="subtext text-xs wrap-anywhere">{showRomaji ? <span className="jp">{word[0]}</span> : word[1]}</div>
                    <div className="mt-1 text-sm font-semibold text-success wrap-anywhere">{word[3]}</div>
                    <div className="subtext mt-0.5 text-[11px]">{lv} ・ 第{lesson}課</div>
                  </button>
                  <button onClick={() => toggleFav(key)} className={cn('shrink-0', fav ? 'text-accent' : 'subtext')} aria-label="প্রিয়">
                    <Star size={18} fill={fav ? 'currentColor' : 'none'} />
                  </button>
                  <button onClick={() => speak(word[0])} className="neu-btn flex h-10 w-10 shrink-0 items-center justify-center text-accent" aria-label="শোনো"><Volume2 size={17} /></button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
