import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { createPortal } from 'react-dom';
import {
  ArrowUpRight, BookOpen, ChevronDown, ChevronRight, ClipboardCheck, Facebook, Globe2, Headphones,
  Home, Languages, LogIn, LogOut, MapPin, Moon, Pause, Play, SkipBack, SkipForward, Sparkles, Sun,
  Trophy, User, UserRound, Volume2, VolumeX, LibraryBig, Menu, X, Layers3, BookMarked, WifiOff, Download,
} from 'lucide-react';
import { useProgress } from '../context/ProgressContext';
import { useProfile } from '../context/ProfileContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useSpeech } from '../context/SpeechContext';
import { KanjiToggle } from './KanaText';
import { cn } from '../lib/utils';
import { useInstallPrompt, useOnlineStatus } from '../lib/pwa';
import { LANGUAGE_OPTIONS } from '../i18n/translations';

const NAV = [
  { to: (level) => `/learn/${level}/1`, match: '/learn', jp: 'たんご', bn: 'লেসন', icon: LibraryBig, prefetch: () => import('../pages/LevelWords') },
  { to: (level) => `/kanji/${level}`, match: '/kanji', jp: 'かんじ', bn: 'কাঞ্জি', icon: Languages, prefetch: () => import('../pages/Kanji') },
  { to: () => '/kana', match: '/kana', jp: 'かな', bn: 'কানা', icon: Sparkles, prefetch: () => import('../pages/Kana') },
  { to: (level) => `/conversation/${level}`, match: '/conversation', jp: 'かいわ', bn: 'কথা', icon: Headphones, prefetch: () => import('../pages/ConversationBook') },
  { to: (level) => `/quiz/${level}`, match: '/quiz', jp: 'れんしゅう', bn: 'কুইজ', icon: ClipboardCheck, prefetch: () => import('../pages/Quiz') },
  { to: (level) => `/mock-test/${level}`, match: '/mock-test', jp: 'もぎ', bn: 'মক', icon: Trophy, prefetch: () => import('../pages/MockTest') },
];

const HOME_LINK = { to: () => '/', match: '/', jp: 'ホーム', bn: 'হোম', icon: Home };
const MORE_LINKS = [
  { to: () => '/grammar', match: '/grammar', jp: 'ぶんぽう', bn: 'ব্যাকরণ', icon: BookMarked },
  { to: () => '/cards', match: '/cards', jp: 'カード', bn: 'ফ্ল্যাশকার্ড', icon: Layers3 },
  // Keep the textbook available without crowding the main categories.
  { to: (level, book) => `/textbook/${level}/${book}`, match: '/textbook', jp: 'きょうかしょ', bn: 'টেক্সটবুক', icon: BookOpen, prefetch: () => import('../pages/Textbook') },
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
  const { progress, toggleTheme, setAutoRead } = useProgress();
  const { language, setLanguage, t } = useLanguage();
  const online = useOnlineStatus();
  const installPrompt = useInstallPrompt();
  const { player, pause, resume, next, prev, cycleSpeed, stop } = useSpeech();
  const location = useLocation();
  const level = progress.level || 'N5';
  const book = progress.book?.[level] || 1;
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const closeMenu = useCallback(() => setMenuOpen(false), []);
  const isActive = (item) => (item.match === '/' ? location.pathname === '/' : location.pathname.startsWith(item.match));

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname, location.search]);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">মূল কনটেন্টে যাও</a>
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--surface)_92%,transparent)] backdrop-blur-xl">
        <div className="mx-auto flex min-h-[68px] max-w-7xl items-center gap-2 px-3 md:min-h-[76px] md:px-6">
          <button
            ref={menuButtonRef}
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl subtext transition hover:bg-[var(--surface-subtle)] hover:text-accent"
            onClick={() => setMenuOpen(true)}
            aria-label="ক্যাটাগরি মেনু খুলুন"
            aria-haspopup="dialog"
            aria-expanded={menuOpen}
            title="ক্যাটাগরি ・ メニュー"
          >
            <Menu size={25} strokeWidth={2.2} />
          </button>
          <NavLink to="/" className="group flex min-h-[44px] min-w-0 shrink-0 items-center gap-2.5 rounded-xl" aria-label="মিনাসান হোম">
            <span className="relative flex h-10 w-10 items-center justify-center rounded-[13px] bg-accent-fill text-xl font-extrabold text-white shadow-sm md:h-11 md:w-11 md:text-2xl">
              <span className="jp">み</span>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)] bg-success" />
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className="flex items-center gap-2">
                <span className="truncate text-base font-extrabold leading-tight tracking-tight md:text-lg">মিনাসান</span>
                <span className="badge badge-accent !min-h-[22px] !px-2 !py-0 !text-[9px]">{level}</span>
              </span>
              <span className="subtext hidden text-[10px] font-semibold sm:block"><span className="jp">みなさん</span> ・ জাপানি শেখো সহজে</span>
            </span>
          </NavLink>

          <div className="ml-auto flex shrink-0 items-center gap-1">
            {!online && (
              <span className="badge badge-accent !min-h-[30px] !px-2" title="ইন্টারনেট সংযোগ নেই—সংরক্ষিত কনটেন্ট দিয়ে শেখা চলবে" aria-label="অফলাইন মোড">
                <WifiOff size={14} /> <span className="hidden md:inline">অফলাইন</span>
              </span>
            )}
            <KanjiToggle compact className="!hidden !h-11 !w-11 !px-0 sm:!inline-flex" />
            <button
              className={cn('icon-btn relative !hidden !h-11 !w-11 sm:!inline-flex', progress.autoRead && 'pressed text-success')}
              onClick={() => setAutoRead(!progress.autoRead)}
              aria-label={progress.autoRead ? 'অটো-রিডিং চালু' : 'অটো-রিডিং বন্ধ'}
              aria-pressed={progress.autoRead}
              title="অটো-রিডিং ・ じどうよみ"
            >
              {progress.autoRead ? <Volume2 size={18} /> : <VolumeX size={18} />}
              {progress.autoRead && <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-success" />}
            </button>
            <LanguageSelect language={language} setLanguage={setLanguage} t={t} />
            <button className="icon-btn !h-11 !w-11" onClick={toggleTheme} aria-label={progress.theme === 'dark' ? t('লাইট থিম') : t('ডার্ক থিম')} title="ライト / ダーク">
              {progress.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <ProfileMenu t={t} />
          </div>
        </div>
      </header>

      {menuOpen && (
        <CategoryMenu
          level={level}
          book={book}
          isActive={isActive}
          onClose={closeMenu}
          returnFocusRef={menuButtonRef}
          online={online}
          installPrompt={installPrompt}
        />
      )}

      <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-3 pb-10 pt-5 outline-none md:px-6 md:pb-12 md:pt-7">
        <Suspense fallback={<PageLoader />}><Outlet /></Suspense>
      </main>

      <footer className="mx-auto max-w-7xl px-3 pb-10 pt-2 md:px-6 md:pb-10 lg:pb-8">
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

    </div>
  );
}


function LanguageSelect({ language, setLanguage, t }) {
  return (
    <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--surface)] subtext sm:w-auto" title={t('ভাষা')}>
      <Globe2 size={17} className="pointer-events-none absolute left-3" aria-hidden="true" />
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t('ভাষা')}
        className="h-11 w-11 cursor-pointer appearance-none rounded-xl bg-transparent pl-9 pr-1 text-transparent outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] sm:w-auto sm:py-0 sm:pl-9 sm:pr-7 sm:text-sm sm:font-extrabold sm:text-[var(--text)]"
      >
        {LANGUAGE_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.native}</option>)}
      </select>
      <ChevronDown size={13} className="pointer-events-none absolute right-2 hidden sm:block" aria-hidden="true" />
    </span>
  );
}

function ProfileMenu({ t }) {
  const { user, signOut } = useProgress();
  const { displayName, avatarUrl } = useProfile();
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const name = displayName || t('শিক্ষার্থী');
  const email = typeof user?.email === 'string' ? user.email : '';

  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => { if (!rootRef.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('আমার প্রোফাইল')}
        className="flex h-11 min-w-[44px] items-center gap-2 rounded-xl border border-transparent px-1 transition hover:border-[var(--line)] hover:bg-[var(--surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
      >
        <span className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-visible rounded-full bg-accent-fill text-sm font-extrabold text-white">
          {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full rounded-full object-cover" referrerPolicy="no-referrer" /> : name.charAt(0).toUpperCase()}
          <span className={cn('absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--surface)]', user ? 'bg-success' : 'bg-warning')} />
        </span>
        <span className="hidden min-w-0 text-left md:block">
          <span data-no-translate className="block max-w-[110px] truncate text-xs font-extrabold">{name}</span>
          <span data-no-translate className="subtext block max-w-[110px] truncate text-[9px]">{user ? email : t('প্রোফাইল')}</span>
        </span>
        <ChevronDown size={14} className={cn('hidden subtext transition md:block', open && 'rotate-180')} />
      </button>

      {open && (
        <div role="menu" aria-label={t('আমার প্রোফাইল')} className="absolute right-0 top-[calc(100%+8px)] z-[70] w-[min(calc(100vw-1.5rem),310px)] overflow-hidden rounded-[18px] border border-[var(--line)] bg-[var(--surface)] shadow-dialog">
          <div className="flex items-center gap-3 border-b border-[var(--line)] bg-[var(--surface-subtle)] p-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-fill font-extrabold text-white">
              {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" referrerPolicy="no-referrer" /> : name.charAt(0).toUpperCase()}
            </span>
            <span className="min-w-0">
              <span data-no-translate className="block truncate text-sm font-extrabold">{name}</span>
              <span data-no-translate className="subtext block truncate text-[11px]">{email || t('লগইন ছাড়া এই প্রোফাইল শুধু এই ডিভাইসে থাকবে')}</span>
            </span>
          </div>
          <div className="p-2">
            <NavLink to="/profile" role="menuitem" onClick={() => setOpen(false)} className="flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-sm font-bold subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]">
              <UserRound size={18} /> {t('আমার প্রোফাইল')}
            </NavLink>
            <NavLink to="/profile#destination" role="menuitem" onClick={() => setOpen(false)} className="flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-sm font-bold subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]">
              <MapPin size={18} /> {t('গন্তব্য বদলাও')}
            </NavLink>
            <div className="my-1 border-t border-[var(--line)]" />
            {user ? (
              <button type="button" role="menuitem" onClick={() => { setOpen(false); signOut(); }} className="flex min-h-[46px] w-full items-center gap-3 rounded-xl px-3 text-left text-sm font-bold text-[var(--danger)] transition hover:bg-[var(--surface-subtle)]">
                <LogOut size={18} /> {t('লগআউট')}
              </button>
            ) : (
              <NavLink to="/auth" role="menuitem" onClick={() => setOpen(false)} className="flex min-h-[46px] items-center gap-3 rounded-xl px-3 text-sm font-bold subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]">
                <LogIn size={18} /> {t('লগইন বা সাইন আপ')}
              </NavLink>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryMenu({ level, book, isActive, onClose, returnFocusRef, online, installPrompt }) {
  const { progress, setAutoRead, toggleTheme } = useProgress();
  const { language, setLanguage, t } = useLanguage();
  const panelRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const appRoot = document.getElementById('root');
    const previousInert = appRoot?.inert;
    if (appRoot) appRoot.inert = true;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !panelRef.current) return;
      const focusable = [...panelRef.current.querySelectorAll('button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')]
        .filter((node) => {
          const style = window.getComputedStyle(node);
          return style.display !== 'none' && style.visibility !== 'hidden';
        });
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || !panelRef.current.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !panelRef.current.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      if (appRoot) appRoot.inert = Boolean(previousInert);
      window.removeEventListener('keydown', onKey);
      const target = returnFocusRef?.current;
      if (target instanceof HTMLElement && document.contains(target)) target.focus();
    };
  }, [onClose, returnFocusRef]);

  const renderLink = (item) => {
    const Icon = item.icon;
    const active = isActive(item);
    return (
      <NavLink
        key={item.jp + item.bn}
        to={item.to(level, book)}
        onClick={onClose}
        onPointerDown={() => prefetchRoute(item.prefetch, item.match)}
        onPointerEnter={() => prefetchRoute(item.prefetch, item.match)}
        onFocus={() => prefetchRoute(item.prefetch, item.match)}
        className={cn(
          'flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left transition',
          active ? 'bg-accent/10 text-[var(--accent-strong)]' : 'subtext hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]',
        )}
        aria-current={active ? 'page' : undefined}
      >
        <Icon size={20} strokeWidth={active ? 2.35 : 1.9} className="shrink-0" />
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-extrabold">{item.bn}</span>
          <span className="jp mt-0.5 block text-[10px] font-semibold opacity-75">{item.jp}</span>
        </span>
        {active && <span className="h-2 w-2 shrink-0 rounded-full bg-accent-fill" aria-hidden="true" />}
      </NavLink>
    );
  };

  return createPortal(
    <div className="fixed inset-0 z-[90]">
      <button
        type="button"
        className="absolute inset-0 h-full w-full cursor-default bg-[#17202c]/45 backdrop-blur-[2px]"
        onClick={onClose}
        aria-label="মেনু বন্ধ করুন"
        tabIndex={-1}
      />
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="category-menu-title"
        className="relative flex h-[100dvh] w-[min(86vw,340px)] flex-col bg-[var(--surface)] shadow-dialog"
      >
        <div className="flex min-h-[68px] shrink-0 items-center gap-3 border-b border-[var(--line)] px-4">
          <span className="jp flex h-10 w-10 items-center justify-center rounded-[13px] bg-accent-fill text-xl font-extrabold text-white">み</span>
          <div className="min-w-0 flex-1">
            <h2 id="category-menu-title" className="font-extrabold">ক্যাটাগরি</h2>
            <p className="jp subtext text-[10px] font-semibold">メニュー ・ {level}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl subtext transition hover:bg-[var(--surface-subtle)] hover:text-accent"
            onClick={onClose}
            aria-label="মেনু বন্ধ করুন"
          >
            <X size={22} />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-4">
          <div className="space-y-1">{[HOME_LINK, ...NAV].map(renderLink)}</div>
          <div className="my-4 border-t border-[var(--line)]" />
          <div className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-[0.16em] subtext">আরও ・ そのほか</div>
          <div className="space-y-1">{MORE_LINKS.map(renderLink)}</div>
        </div>

        <div className="shrink-0 space-y-1 border-t border-[var(--line)] p-3 safe-bottom">
          <div className="mb-2 flex min-h-[40px] items-center gap-2 rounded-xl bg-[var(--surface-subtle)] px-3 text-xs font-bold">
            {online ? <span className="h-2 w-2 rounded-full bg-success" /> : <WifiOff size={15} className="text-warning" />}
            <span>{online ? 'সব কনটেন্ট অফলাইনেও পাওয়া যাবে' : 'অফলাইন—সংরক্ষিত কনটেন্ট চলছে'}</span>
          </div>
          {installPrompt?.canInstall && (
            <button
              type="button"
              onClick={installPrompt.install}
              className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left text-accent transition hover:bg-accent/10"
            >
              <Download size={20} />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-extrabold">অ্যাপ ইনস্টল করো</span>
                <span className="jp mt-0.5 block text-[10px] font-semibold opacity-75">オフラインで つかう</span>
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setAutoRead(!progress.autoRead)}
            className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
            aria-pressed={progress.autoRead}
          >
            {progress.autoRead ? <Volume2 size={20} /> : <VolumeX size={20} />}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">অটো-রিডিং</span>
              <span className="jp mt-0.5 block text-[10px] font-semibold opacity-75">じどうよみ</span>
            </span>
            <span className={cn('text-xs font-extrabold', progress.autoRead ? 'text-success' : 'subtext')}>{progress.autoRead ? 'চালু' : 'বন্ধ'}</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]"
          >
            {progress.theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">{progress.theme === 'dark' ? t('লাইট থিম') : t('ডার্ক থিম')}</span>
              <span className="jp mt-0.5 block text-[10px] font-semibold opacity-75">ライト / ダーク</span>
            </span>
          </button>
          <label className="flex min-h-[52px] w-full items-center gap-3 rounded-xl px-3 text-left subtext transition hover:bg-[var(--surface-subtle)] hover:text-[var(--text)]">
            <Globe2 size={20} className="shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-extrabold">{t('ভাষা')}</span>
              <span className="jp mt-0.5 block text-[10px] font-semibold opacity-75">げんご</span>
            </span>
            <select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label={t('ভাষা নির্বাচন করো')} className="min-h-[44px] max-w-[118px] rounded-xl border border-[var(--line)] bg-[var(--surface)] px-2 text-xs font-extrabold text-[var(--text)]">
              {LANGUAGE_OPTIONS.map((item) => <option key={item.id} value={item.id}>{item.native}</option>)}
            </select>
          </label>
          {renderLink({ to: () => '/profile', match: '/profile', jp: 'プロフィール', bn: t('আমার প্রোফাইল'), icon: UserRound })}
        </div>
      </section>
    </div>,
    document.body,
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
