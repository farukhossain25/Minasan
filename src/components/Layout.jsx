import { Suspense } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { ArrowUpRight, BookOpen, ChevronRight, ClipboardCheck, Facebook, Headphones, Home, Languages, Moon, Pause, Play, SkipBack, SkipForward, Sparkles, Sun, Trophy, User, Volume2, VolumeX } from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useSpeech } from '../context/SpeechContext';
import { KanjiToggle } from './KanaText';
import { cn } from '../lib/utils';

const NAV = [
  { to: () => '/', match: '/', jp: 'ホーム', bn: 'হোম', icon: Home },
  { to: (level) => `/kanji/${level}`, match: '/kanji', jp: 'かんじ', bn: 'কাঞ্জি', icon: Languages, prefetch: () => import('../pages/Kanji') },
  { to: (level, book) => `/textbook/${level}/${book}`, match: '/textbook', jp: 'きょうかしょ', bn: 'বই', icon: BookOpen, prefetch: () => import('../pages/Textbook') },
  { to: (level) => `/conversation/${level}`, match: '/conversation', jp: 'かいわ', bn: 'কথা', icon: Headphones, prefetch: () => import('../pages/ConversationBook') },
  { to: () => '/kana', match: '/kana', jp: 'かな', bn: 'কানা', icon: Sparkles, prefetch: () => import('../pages/Kana') },
  { to: (level) => `/quiz/${level}`, match: '/quiz', jp: 'れんしゅう', bn: 'কুইজ', icon: ClipboardCheck, prefetch: () => import('../pages/Quiz') },
  { to: (level) => `/mock-test/${level}`, match: '/mock-test', jp: 'もぎ', bn: 'মক', icon: Trophy, prefetch: () => import('../pages/MockTest') },
];

const MOBILE_NAV = [NAV[0], NAV[1], NAV[2], NAV[3], NAV[5], NAV[6]];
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
        <div className="neu-inset mx-auto flex h-16 w-16 animate-pulse items-center justify-center rounded-[22px] text-2xl font-extrabold text-accent jp">み</div>
        <p className="subtext mt-4 text-sm font-semibold">পৃষ্ঠা লোড হচ্ছে… ・ よみこみちゅう</p>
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
      <header className="sticky top-0 z-40 px-2.5 pt-2.5 md:px-6 md:pt-4">
        <div className="neu relative mx-auto max-w-7xl overflow-hidden !rounded-[26px]">
          <div className="absolute inset-x-8 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-accent to-transparent opacity-80" />
          <div className="flex items-center gap-2 px-3 py-2.5 md:gap-3 md:px-5 md:py-3">
            <NavLink to="/" className="group flex min-w-0 items-center gap-2.5" aria-label="মিনাসান হোম">
              <span className="neu-inset relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-accent md:h-12 md:w-12 md:text-2xl">
                <span className="jp">み</span>
                <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[var(--surface)] bg-success" />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-2">
                  <span className="truncate text-base font-extrabold leading-tight tracking-tight md:text-xl">মিনাসান</span>
                  <span className="hidden rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-extrabold text-accent sm:inline">{level}</span>
                </span>
                <span className="subtext hidden truncate text-[10px] font-semibold sm:block md:text-[11px]">
                  <span className="jp">みなさん</span> ・ জাপানি শেখো সহজে
                </span>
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
                    onPointerDown={() => prefetchRoute(item.prefetch, item.match)}
                    onPointerEnter={() => prefetchRoute(item.prefetch, item.match)}
                    onFocus={() => prefetchRoute(item.prefetch, item.match)}
                    className={cn(
                      'group relative flex min-w-[58px] flex-col items-center gap-1 rounded-2xl px-2 py-2 text-center transition',
                      active ? 'neu-inset text-accent' : 'subtext hover:text-accent',
                    )}
                    aria-current={active ? 'page' : undefined}
                  >
                    <Icon size={16} strokeWidth={active ? 2.5 : 2} />
                    <span className="jp text-[9px] font-bold leading-none">{item.jp}</span>
                    <span className="text-[10px] font-bold leading-none">{item.bn}</span>
                  </NavLink>
                );
              })}
            </nav>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 lg:ml-2 lg:gap-2">
              <KanjiToggle compact className="!hidden !h-11 !w-11 !px-0 sm:!flex" />
              <button
                className={cn('icon-btn relative !h-10 !w-10 md:!h-11 md:!w-11', progress.autoRead && 'pressed text-success')}
                onClick={() => setAutoRead(!progress.autoRead)}
                aria-label={progress.autoRead ? 'অটো-রিডিং চালু' : 'অটো-রিডিং বন্ধ'}
                title="অটো-রিডিং ・ じどうよみ"
              >
                {progress.autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
                {progress.autoRead && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-success" />}
              </button>
              <button
                className="icon-btn !h-10 !w-10 md:!h-11 md:!w-11"
                onClick={toggleTheme}
                aria-label={progress.theme === 'dark' ? 'লাইট থিম' : 'ডার্ক থিম'}
                title="ライト / ダーク"
              >
                {progress.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <NavLink
                to="/auth"
                className={cn('icon-btn relative !h-10 !w-10 md:!h-11 md:!w-11', user && 'text-success')}
                aria-label={user ? 'আমার অ্যাকাউন্ট' : 'লগইন বা সাইন আপ'}
                title="アカウント ・ অ্যাকাউন্ট"
              >
                <User size={18} />
                <span className={cn('absolute bottom-1 right-1 h-2 w-2 rounded-full border border-[var(--surface)]', user ? 'bg-success' : 'bg-accent')} />
              </NavLink>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3 pb-8 pt-5 md:px-6 md:pb-10 md:pt-7">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>

      <footer className="mx-auto max-w-7xl px-3 pb-28 pt-2 md:px-6 md:pb-10 lg:pb-8">
        <div className="neu relative overflow-hidden !rounded-[30px]">
          <div className="absolute inset-x-10 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-transparent via-accent to-transparent opacity-70" />
          <div className="grid gap-8 p-6 md:p-8 lg:grid-cols-[1.25fr_0.75fr_0.85fr_1fr] lg:gap-7">
            <div>
              <NavLink to="/" className="inline-flex items-center gap-3" aria-label="ফুটার থেকে মিনাসান হোম">
                <span className="neu-inset jp flex h-12 w-12 items-center justify-center rounded-2xl text-2xl font-extrabold text-accent">み</span>
                <span>
                  <span className="block text-lg font-extrabold tracking-tight">Minasan</span>
                  <span className="jp subtext block text-[11px] font-semibold">みなさん ・ জাপানি শেখো সহজে</span>
                </span>
              </NavLink>
              <p className="subtext mt-4 max-w-sm text-xs leading-6">
                বাংলা ভাষাভাষীদের জন্য Minna no Nihongo-ভিত্তিক জাপানি শেখার সহজ পথ—শব্দ, কানা, কাঞ্জি, কথোপকথন ও অনুশীলন।
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="chip !py-1 text-[10px]">N5 ・ しょきゅう Ⅰ</span>
                <span className="chip !py-1 text-[10px]">N4 ・ しょきゅう Ⅱ</span>
              </div>
            </div>

            <nav aria-label="ফুটার শেখার লিংক">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] subtext">শেখো ・ まなぶ</h2>
              <ul className="mt-3 space-y-1.5">
                {[
                  { to: '/learn/N5', bn: 'N5 শব্দ', jp: 'たんご' },
                  { to: '/learn/N4', bn: 'N4 শব্দ', jp: 'たんご' },
                  { to: '/kana', bn: 'হিরাগানা・কাতাকানা', jp: 'かな' },
                ].map((item) => (
                  <li key={item.bn}>
                    <NavLink to={item.to} className="group flex items-center gap-1.5 py-1 text-xs font-bold subtext transition hover:text-accent">
                      <ChevronRight size={13} className="shrink-0 transition group-hover:translate-x-0.5" />
                      <span>{item.bn}</span>
                      <span className="jp text-[9px] opacity-70">{item.jp}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <nav aria-label="ফুটার অনুশীলনের লিংক">
              <h2 className="text-[11px] font-extrabold uppercase tracking-[0.16em] subtext">অনুশীলন ・ れんしゅう</h2>
              <ul className="mt-3 space-y-1.5">
                {[
                  { to: `/kanji/${level}`, bn: 'কাঞ্জি', jp: 'かんじ' },
                  { to: `/conversation/${level}`, bn: 'কথোপকথন', jp: 'かいわ' },
                  { to: `/quiz/${level}`, bn: 'কুইজ', jp: 'クイズ' },
                ].map((item) => (
                  <li key={item.bn}>
                    <NavLink to={item.to} className="group flex items-center gap-1.5 py-1 text-xs font-bold subtext transition hover:text-accent">
                      <ChevronRight size={13} className="shrink-0 transition group-hover:translate-x-0.5" />
                      <span>{item.bn}</span>
                      <span className="jp text-[9px] opacity-70">{item.jp}</span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="rounded-[22px] border border-[var(--line)] bg-accent/5 p-4">
              <div className="text-[10px] font-extrabold uppercase tracking-[0.16em] subtext">ডেভেলপার ・ かいはつしゃ</div>
              <p className="mt-2 text-sm font-extrabold">Md.Foisal Iqbal</p>
              <p className="subtext mt-1 text-[11px] leading-5">মতামত ও যোগাযোগের জন্য Facebook-এ যুক্ত হও।</p>
              <a
                href="https://www.facebook.com/foysal.iqbal.359"
                target="_blank"
                rel="noreferrer"
                className="neu-btn mt-3 inline-flex w-full items-center justify-center gap-2 px-4 py-2.5 text-xs font-extrabold text-accent"
                aria-label="Md.Foisal Iqbal — Facebook"
              >
                <Facebook size={16} /> Facebook <ArrowUpRight size={14} />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-2 border-t border-[var(--line)] px-6 py-4 text-center sm:flex-row sm:text-left">
            <span className="subtext text-[10px] font-semibold">© {new Date().getFullYear()} Minasan <span className="jp">みなさん</span> ・ সর্বস্বত্ব সংরক্ষিত</span>
            <a
              href="https://www.facebook.com/foysal.iqbal.359"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-accent transition hover:underline"
              aria-label="Developed by Md.Foisal Iqbal — Facebook"
            >
              Developed by Md.Foisal Iqbal <Facebook size={14} />
            </a>
          </div>
        </div>
      </footer>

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

      <nav className="fixed inset-x-0 bottom-0 z-40 px-3 pb-3 safe-bottom lg:hidden" aria-label="মোবাইল মেনু">
        <div className="neu mx-auto flex max-w-lg items-stretch justify-around !rounded-[26px] px-2 py-2">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(item);
            return (
              <NavLink
                key={item.jp}
                to={item.to(level, book)}
                onPointerDown={() => prefetchRoute(item.prefetch, item.match)}
                onPointerEnter={() => prefetchRoute(item.prefetch, item.match)}
                onFocus={() => prefetchRoute(item.prefetch, item.match)}
                className={cn('flex min-w-0 flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-1.5', active ? 'text-accent' : 'subtext')}
              >
                <span className={cn('flex h-7 w-10 items-center justify-center rounded-xl transition', active && 'neu-inset')}>
                  <Icon size={18} />
                </span>
                <span className="truncate text-[10px] font-bold">{item.bn}</span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}