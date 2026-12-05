import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  ArrowUpRight, BookOpen, ChevronRight, ClipboardCheck, Facebook, Headphones,
  Home, Languages, Moon, Pause, Play, SkipBack, SkipForward, Sparkles, Sun,
  Trophy, User, Volume2, VolumeX, LibraryBig,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { KanjiToggle } from './KanaText';
import { cn } from '../lib/utils';

const NAV = [
  { to: (level) => `/learn/${level}/1`, match: '/learn', jp: 'たんご', bn: 'লেসন', icon: LibraryBig, prefetch: () => import('../pages/LevelWords') },
  { to: (level) => `/kanji/${level}`, match: '/kanji', jp: 'かんじ', bn: 'কাঞ্জি', icon: Languages, prefetch: () => import('../pages/Kanji') },
  { to: (level, book) => `/textbook/${level}/${book}`, match: '/textbook', jp: 'きょうかしょ', bn: 'বই', icon: BookOpen, prefetch: () => import('../pages/Textbook') },
  { to: (level) => `/conversation/${level}`, match: '/conversation', jp: 'かいわ', bn: 'কথা', icon: Headphones, prefetch: () => import('../pages/ConversationBook') },
  { to: () => '/kana', match: '/kana', jp: 'かな', bn: 'কানা', icon: Sparkles, prefetch: () => import('../pages/Kana') },
  { to: (level) => `/quiz/${level}`, match: '/quiz', jp: 'れんしゅう', bn: 'কুইজ', icon: ClipboardCheck, prefetch: () => import('../pages/Quiz') },
  { to: (level) => `/mock-test/${level}`, match: '/mock-test', jp: 'もぎ', bn: 'মক', icon: Trophy, prefetch: () => import('../pages/MockTest') },
];

const MOBILE_NAV = [
  { to: () => '/', match: '/', bn: 'হোম', icon: Home },
  { to: (level) => `/learn/${level}/1`, match: '/learn', bn: 'শব্দ', icon: LibraryBig },
  { to: (level) => `/kanji/${level}`, match: '/kanji', bn: 'কাঞ্জি', icon: Languages },
  { to: (level, book) => `/textbook/${level}/${book}`, match: '/textbook', bn: 'বই', icon: BookOpen },
  { to: (level) => `/quiz/${level}`, match: '/quiz', bn: 'কুইজ', icon: ClipboardCheck },
];
const prefetched = new Set();

function prefetchRoute(loader, key) {
  if (!loader || prefetched.has(key)) return;
  prefetched.add(key);
  try { loader().catch(() => prefetched.delete(key)); } catch { prefetched.delete(key); }
}

function PageLoader() {
  return (
    <div className="flex min-h-[55vh] items-center justify-center" role="status" aria-live="polite">
      <div className="text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--surface)] text-2xl font-extrabold text-accent shadow-sm jp">み</div>
        <p className="subtext mt-4 text-sm font-semibold">পৃষ্ঠা লোড হচ্ছে… <span className="jp">よみこみちゅう</span></p>
      </div>
    </div>
  );
}

export default function Layout() {
  const { progress, user, toggleTheme, setAutoRead } = useProgress();
  const { player, pause, resume, next, prev, cycleSpeed, stop } = useSpeech();
  const location = useLocation();
  const level = progress.level || 'N5';
  const book = progress.book?.[level] || 1;
  const isActive = (item) => (item.match === '/' ? location.pathname === '/' : location.pathname.startsWith(item.match));

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">মূল কনটেন্টে যাও</a>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center gap-2 px-3 md:min-h-[76px] md:px-6">
          <NavLink to="/" className="group flex min-h-[44px] min-w-0 shrink-0 items-center gap-2.5 rounded-xl" aria-label="মিনাসান হোম">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-[13px] bg-accent-fill text-xl font-extrabold text-white shadow-sm md:h-11 md:w-11 md:text-2xl">
              <span className="jp">み</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-success" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="truncate text-base font-extrabold leading-tight tracking-tight md:text-lg">মিনাসান</span>
                <span className="badge badge-accent !min-h-[22px] !px-2 !py-0 !text-[9px]">{level}</span>
              </span>
              <span className="subtext hidden text-[10px] font-semibold sm:block"><span className="jp">みなさん</span> ・ জাপানি শেখো সহজে</span>
            </span>
          </NavLink>

          <nav className="ml-auto hidden items-center gap-0.5 lg:flex" aria-label="প্রধান মেনু">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);
              return (
                <NavLink
                  key={item.jp}
                  to={item.to(level, book)}
                  title={`${item.jp} ・ ${item.bn}`}
                  onPointerDown={() => prefetchRoute(item.prefetch, item.match)}
                  onPointerEnter={() => prefetchRoute(item.prefetch, item.match)}
                  onFocus={() => prefetchRoute(item.prefetch, item.match)}
                  className={cn(
                    'flex min-h-[46px] min-w-[54px] flex-col items-center justify-center gap-1 rounded-xl px-2 text-center transition',
                    active ? 'bg-accent/10 text-[var(--accent-strong)]' : 'subtext hover:bg-[var(--surface-subtle)] hover:text-accent',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  <Icon size={17} strokeWidth={active ? 2.4 : 2} />
                  <span className="text-[10px] font-bold leading-none">{item.bn}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-2">
            <KanjiToggle compact className="!hidden !h-11 !w-11 !px-0 sm:!inline-flex" />
            <button
              className={cn('icon-btn relative !h-11 !w-11', progress.autoRead && 'pressed text-success')}
              onClick={() => setAutoRead(!progress.autoRead)}
              aria-label={progress.autoRead ? 'অটো-রিডিং চালু' : 'অটো-রিডিং বন্ধ'}
              aria-pressed={progress.autoRead}
              title="অটো-রিডিং ・ じどうよみ"
            >
              {progress.autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
              {progress.autoRead && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-success" />}
            </button>
            <button className="icon-btn !h-11 !w-11" onClick={toggleTheme} aria-label={progress.theme === 'dark' ? 'লাইট থিম' : 'ডার্ক থিম'} title="ライト / ダーク">
              {progress.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <NavLink to="/auth" className={cn('icon-btn relative !h-11 !w-11', user && 'text-success')} aria-label={user ? 'আমার অ্যাকাউন্ট' : 'লগইন বা সাইন আপ'} title="アカウント ・ অ্যাকাউন্ট">
              <User size={18} />
              <span className={cn('absolute bottom-1 right-1 h-2 w-2 rounded-full border border-[var(--surface)]', user ? 'bg-success' : 'bg-accent-fill')} />
            </NavLink>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-3 pb-10 pt-5 outline-none md:px-6 md:pb-12 md:pt-7">
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </main>

      <footer className="mx-auto max-w-7xl px-3 pb-28 pt-2 md:px-6 md:pb-10 lg:pb-8">
        <div className="overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] shadow-sm">
          <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1.3fr_.75fr_.85fr_1fr] lg:gap-8">
            <div>
              <NavLink to="/" className="inline-flex items-center gap-3" aria-label="ফুটার থেকে মিনাসান হোম">
                <span className="jp flex h-11 w-11 items-center justify-center rounded-[13px] bg-accent-fill text-2xl font-extrabold text-white">み</span>
                <span>
                  <span className="block text-lg font-extrabold tracking-tight">Minasan</span>
                  <span className="jp subtext block text-[11px] font-semibold">みなさん ・ জাপানি শেখো সহজে</span>
                </span>
              </NavLink>
              <p className="subtext mt-4 max-w-sm text-xs leading-6">বাংলা ভাষাভাষীদের জন্য Minna no Nihongo-ভিত্তিক জাপানি শেখার সহজ পথ—শব্দ, কানা, কাঞ্জি, কথোপকথন ও অনুশীলন।</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="badge">N5 ・ しょきゅう Ⅰ</span>
                <span className="badge">N4 ・ しょきゅう Ⅱ</span>
              </div>
            </div>

            <nav aria-label="ফুটার শেখার লিংক">
              <h2 className="eyebrow !tracking-[0.13em] !text-[var(--muted)]">শেখো ・ まなぶ</h2>
              <ul className="mt-3 space-y-1">
                {[
                  { to: '/learn/N5', bn: 'N5 শব্দ', jp: 'たんご' },
                  { to: '/learn/N4', bn: 'N4 শব্দ', jp: 'たんご' },
                  { to: '/kana', bn: 'হিরাগানা・কাতাকানা', jp: 'かな' },
                ].map((item) => <FooterLink key={item.bn} {...item} />)}
              </ul>
            </nav>

            <nav aria-label="ফুটার অনুশীলনের লিংক">
              <h2 className="eyebrow !tracking-[0.13em] !text-[var(--muted)]">অনুশীলন ・ れんしゅう</h2>
              <ul className="mt-3 space-y-1">
                {[
                  { to: `/kanji/${level}`, bn: 'কাঞ্জি', jp: 'かんじ' },
                  { to: `/conversation/${level}`, bn: 'কথোপকথন', jp: 'かいわ' },
                  { to: `/quiz/${level}`, bn: 'কুইজ', jp: 'クイズ' },
                ].map((item) => <FooterLink key={item.bn} {...item} />)}
              </ul>
            </nav>

            <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface-subtle)] p-4">
              <div className="eyebrow !tracking-[0.13em] !text-[var(--muted)]">ডেভেলপার ・ かいはつしゃ</div>
              <p className="mt-2 text-sm font-extrabold">Md.Foisal Iqbal</p>
              <p className="subtext mt-1 text-[11px] leading-5">মতামত ও যোগাযোগের জন্য Facebook-এ যুক্ত হও।</p>
              <a href="https://www.facebook.com/foysal.iqbal.359" target="_blank" rel="noopener noreferrer" className="neu-btn mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 px-4 text-xs font-extrabold text-accent" aria-label="Md.Foisal Iqbal — Facebook">
                <Facebook size={16} /> Facebook <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-[var(--line)] px-6 py-4 text-center sm:flex-row sm:text-left">
            <span className="subtext text-[10px] font-semibold">© {new Date().getFullYear()} Minasan <span className="jp">みなさん</span> ・ সর্বস্বত্ব সংরক্ষিত</span>
            <a href="https://www.facebook.com/foysal.iqbal.359" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-1.5 text-[11px] font-extrabold text-accent hover:underline" aria-label="Developed by Md.Foisal Iqbal — Facebook">
              Developed by Md.Foisal Iqbal <Facebook size={14} />
            </a>
          </div>
        </div>
      </footer>

      {player.visible && (
        <div className="audio-player fixed inset-x-3 z-50 md:left-auto md:right-6 md:w-[460px]" role="region" aria-label="অডিও প্লেয়ার">
          <div className="flex flex-wrap items-center gap-2 rounded-[18px] border border-[var(--line)] bg-[var(--surface-raised)] p-3 shadow-dialog">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent"><Volume2 size={19} /></span>
            <div className="min-w-0 flex-1 basis-[calc(100%-3.25rem)] md:basis-auto">
              <div className="truncate text-sm font-bold">{player.text}</div>
              <div className="subtext text-[11px]">{player.index + 1} / {player.total} {player.paused ? '・ ていしちゅう' : '・ さいせいちゅう'}</div>
            </div>
            <button className="icon-btn !h-11 !w-11" onClick={prev} aria-label="আগের"><SkipBack size={17} /></button>
            <button className="icon-btn !h-11 !w-11 text-accent" onClick={player.paused ? resume : pause} aria-label={player.paused ? 'চালিয়ে যাও' : 'থামাও'}>
              {player.paused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button className="icon-btn !h-11 !w-11" onClick={next} aria-label="পরের"><SkipForward size={17} /></button>
            <button className="neu-btn min-h-[44px] min-w-[44px] px-3 text-xs font-extrabold" onClick={cycleSpeed} aria-label="প্লেব্যাক গতি">{progress.speed}x</button>
            <button className="icon-btn !h-11 !w-11" onClick={stop} aria-label="প্লেয়ার বন্ধ">✕</button>
          </div>
        </div>
      )}

      <nav className="fixed inset-x-0 bottom-0 z-40 px-2 pb-2 safe-bottom lg:hidden" aria-label="মোবাইল মেনু">
        <div className="mx-auto flex max-w-lg items-stretch justify-around rounded-[19px] border border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_96%,transparent)] p-1.5 shadow-dialog backdrop-blur-xl">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <NavLink
                key={item.bn}
                to={item.to(level, book)}
                className={cn('flex min-h-[52px] min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[13px] px-1', active ? 'bg-accent/10 text-[var(--accent-strong)]' : 'subtext')}
                aria-current={active ? 'page' : undefined}
              >
                <Icon size={19} strokeWidth={active ? 2.4 : 2} />
                <span className="max-w-full truncate text-[10px] font-bold">{item.bn}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

function FooterLink({ to, bn, jp }) {
  return (
    <li>
      <NavLink to={to} className="group flex min-h-[44px] items-center gap-1.5 py-1 text-xs font-bold subtext transition hover:text-accent">
        <ChevronRight size={13} className="shrink-0 transition group-hover:translate-x-0.5" />
        <span>{bn}</span>
        <span className="jp text-[10px]">{jp}</span>
      </NavLink>
    </li>
  );
}
