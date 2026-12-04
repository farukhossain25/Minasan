import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { BookOpen, ClipboardCheck, Headphones, Home, Languages, Moon, Pause, Play, SkipBack, SkipForward, Sparkles, Sun, Trophy, User, Volume2, VolumeX } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { KanjiToggle } from './KanaText';
import { cn } from '../lib/utils';

const NAV = [
  { to: () => '/', match: '/', jp: 'ホーム', bn: 'হোম', icon: Home },
  { to: (level) => `/kanji/${level}`, match: '/kanji', jp: 'かんじ', bn: 'কাঞ্জি', icon: Languages },
  { to: (level, book) => `/textbook/${level}/${book}`, match: '/textbook', jp: 'きょうかしょ', bn: 'বই', icon: BookOpen },
  { to: (level) => `/conversation/${level}`, match: '/conversation', jp: 'かいわ', bn: 'কথা', icon: Headphones },
  { to: () => '/kana', match: '/kana', jp: 'かな', bn: 'কানা', icon: Sparkles },
  { to: (level) => `/quiz/${level}`, match: '/quiz', jp: 'れんしゅう', bn: 'কুইজ', icon: ClipboardCheck },
  { to: (level) => `/mock-test/${level}`, match: '/mock-test', jp: 'もぎ', bn: 'মক', icon: Trophy },
];

const MOBILE_NAV = [NAV[0], NAV[1], NAV[2], NAV[3], NAV[5], NAV[6]];

export default function Layout() {
  const { progress, toggleTheme, setAutoRead } = useProgress();
  const { player, pause, resume, next, prev, cycleSpeed, stop } = useSpeech();
  const location = useLocation();
  const level = progress.level || 'N5';
  const book = progress.book?.[level] || 1;
  const isActive = (item) => (item.match === '/' ? location.pathname === '/' : location.pathname.startsWith(item.match));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 px-3 pt-3 md:px-6 md:pt-4">
        <div className="neu mx-auto flex max-w-7xl items-center gap-3 !rounded-[24px] px-4 py-3 md:px-5">
          <NavLink to="/" className="flex min-w-0 items-center gap-3">
            <div className="neu-inset flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-accent jp">み</div>
            <div className="min-w-0">
              <div className="truncate text-lg font-extrabold leading-tight">みなさん <span className="text-accent">・</span> মিনাসান</div>
              <div className="subtext hidden text-[11px] sm:block">জাপানি শেখো সহজে ・ にほんごをたのしく</div>
            </div>
          </NavLink>
          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {NAV.map((item) => (
              <NavLink
                key={item.jp}
                to={item.to(level, book)}
                className={cn('rounded-2xl px-2.5 py-2 text-center transition', isActive(item) ? 'neu-inset text-accent' : 'hover:text-accent')}
              >
                <span className="jp block text-[10px] font-bold">{item.jp}</span>
                <span className="block text-[11px] font-semibold">{item.bn}</span>
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2 lg:ml-2">
            <KanjiToggle compact className="!h-11 !w-11 !px-0" />
            <button
              className={cn('icon-btn', progress.autoRead && 'pressed text-success')}
              onClick={() => setAutoRead(!progress.autoRead)}
              aria-label="অটো-রিডিং"
              title="অটো-রিডিং"
            >
              {progress.autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button className="icon-btn" onClick={toggleTheme} aria-label="থিম বদলাও" title="ライト / ダーク">
              {progress.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NavLink to="/auth" className="icon-btn" aria-label="অ্যাকাউন্ট" title="アカウント / অ্যাকাউন্ট">
              <User size={18} />
            </NavLink>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-32 pt-5 md:px-6 md:pb-16 md:pt-7">
        <Outlet />
      </main>

      {player.visible && (
        <div className="fixed inset-x-3 bottom-24 z-50 md:bottom-6 md:left-auto md:right-6 md:w-[440px]">
          <div className="neu flex flex-wrap items-center gap-2 !rounded-[24px] p-3">
            <div className="min-w-0 flex-1 basis-full md:basis-auto">
            <div className="truncate text-sm font-bold">{player.text}</div>
              <div className="subtext text-[11px]">{player.index + 1} / {player.total} {player.paused ? '・ ていしちゅう' : '・ さいせいちゅう'}</div>
            </div>
            <button className="icon-btn" onClick={prev} aria-label="আগের"><SkipBack size={17} /></button>
            <button className="icon-btn text-accent" onClick={player.paused ? resume : pause} aria-label={player.paused ? 'চালিয়ে যাও' : 'থামাও'}>
              {player.paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button className="icon-btn" onClick={next} aria-label="পরের"><SkipForward size={17} /></button>
            <button className="neu-btn px-3 py-2 text-xs font-extrabold" onClick={cycleSpeed}>{progress.speed}x</button>
            <button className="icon-btn" onClick={stop} aria-label="বন্ধ">✕</button>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 safe-bottom lg:hidden">
        <div className="neu mx-auto flex max-w-lg items-stretch justify-around !rounded-[26px] px-2 py-2">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <NavLink key={item.jp} to={item.to(level, book)} className={cn('flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-2xl px-1 py-1.5', active ? 'text-accent' : 'subtext')}>
                <Icon size={19} />
                <span className="truncate text-[10px] font-bold">{item.bn}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
