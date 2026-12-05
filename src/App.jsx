import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import OnboardingGate from './components/OnboardingGate';
import { ContentProvider } from './context/ContentContext';
import { ProfileProvider } from './context/ProfileContext';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { OnboardingProvider } from './context/OnboardingContext';
import Home from './pages/Home';
import { lazy } from 'react';

const Lesson = lazy(() => import('./pages/Lesson'));
const Vocabulary = lazy(() => import('./pages/Vocabulary'));
const LevelWords = lazy(() => import('./pages/LevelWords'));
const Grammar = lazy(() => import('./pages/Grammar'));
const Textbook = lazy(() => import('./pages/Textbook'));
const ConversationBook = lazy(() => import('./pages/ConversationBook'));
const Kana = lazy(() => import('./pages/Kana'));
const Kanji = lazy(() => import('./pages/Kanji'));
const Quiz = lazy(() => import('./pages/Quiz'));
const MockTest = lazy(() => import('./pages/MockTest'));
const Flashcards = lazy(() => import('./pages/Flashcards'));
const Auth = lazy(() => import('./pages/Auth'));
const Profile = lazy(() => import('./pages/Profile'));
const Admin = lazy(() => import('./pages/Admin'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch { window.scrollTo(0, 0); } }, [pathname]);
  return null;
}

const SEO = [
  { test: (path) => path === '/', title: 'Minasan みなさん — বাংলা থেকে জাপানি | N5 & N4', description: 'Minna no Nihongo-র N5 ও N4 জাপানি শেখো বাংলায় — ২,৬৯২টি শব্দ, ১২০টি N5 কাঞ্জি, কানা, টেক্সটবুক, কথোপকথন, অটো-রিডিং ও কুইজ।' },
  { test: (path) => /^\/kanji\/N5/.test(path), title: 'Minna no Nihongo N5-এর ১২০টি কাঞ্জি — অর্থ, পড়া ও Stroke Order | Minasan', description: 'N5-এর ১২০টি কাঞ্জি ধারাবাহিকভাবে শিখো — বাংলা অর্থ, কুন/অন পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।' },
  { test: (path) => path.startsWith('/kanji'), title: 'N5 ও N4 কাঞ্জি — Stroke order ও লেখা অনুশীলন | Minasan', description: 'Minna no Nihongo-র ১২০টি N5 কাঞ্জিসহ বাংলা অর্থ, পড়া, মনে রাখার কৌশল, stroke order, হাতে লেখা ও উদাহরণ।' },
  { test: (path) => path.startsWith('/conversation'), title: 'Minna no Nihongo কথোপকথনের বই — Auto-read | Minasan', description: 'N5 ও N4-এর ৫০টি কথোপকথন জাপানি, Romaji ও বাংলাসহ শুনো। Auto-read একের পর এক পুরো বই পড়বে।' },
  { test: (path) => path.startsWith('/learn') || path.startsWith('/vocabulary'), title: 'N5 ও N4 জাপানি শব্দ — লেসন অনুযায়ী বাংলা অর্থ | Minasan', description: 'Minna no Nihongo-র ১–৫০ লেসনের ২,৬৯২টি জাপানি শব্দের Romaji ও বাংলা অর্থ খুঁজো ও শোনো।' },
  { test: (path) => path.startsWith('/textbook'), title: 'Minna no Nihongo টেক্সটবুক — 文型・例文・会話 | Minasan', description: 'জাপানি শব্দের বইয়ে文型, 例文, 会話, ব্যাকরণ ও অনুশীলন — বাংলা ও জাপানি ভাষায়।' },
  { test: (path) => path.startsWith('/kana'), title: 'হিরাগানা ও কাতাকানা — Stroke order ও হাতে লেখা | Minasan', description: 'হিরাগানা ও কাতাকানা দেখো, stroke order অনুশীলন করো এবং আঙুল দিয়ে সরাসরি লেখো।' },
  { test: (path) => path.startsWith('/quiz'), title: 'জাপানি কুইজ — N5 ও N4 অনুশীলন | Minasan', description: 'প্রতিবার নতুন জাপানি শব্দ, কাঞ্জি ও ব্যাকরণের প্রশ্নে নিজেকে যাচাই করো।' },
  { test: (path) => path.startsWith('/mock-test'), title: 'JLPT N5 ও N4 মক টেস্ট | Minasan', description: 'কাঞ্জি, শব্দ ও ব্যাকরণ মিলিয়ে ৩০টি কঠিন প্রশ্নের ৩০ মিনিটের টাইমড জাপানি মক টেস্ট দাও।' },
  { test: (path) => path.startsWith('/grammar'), title: 'জাপানি ব্যাকরণ — সহজ বাংলা নোট | Minasan', description: 'Minna no Nihongo-র জাপানি ব্যাকরণ সহজ বাংলায় পড়ো ও শোনো।' },
  { test: (path) => path.startsWith('/cards'), title: 'জাপানি ফ্ল্যাশকার্ড | Minasan', description: 'N5 ও N4 জাপানি শব্দ ফ্ল্যাশকার্ডে মনে করো।' },
  { test: (path) => path.startsWith('/lesson/'), title: 'জাপানি লেসন — শব্দ, ব্যাকরণ ও কুইজ | Minasan', description: 'Minna no Nihongo লেসনের শব্দ, বাক্য, কথোপকথন ও অনুশীলন এক জায়গায়।' },
  { test: (path) => path.startsWith('/auth'), title: 'অ্যাকাউন্ট — Minasan', description: 'ঐচ্ছিক Google বা ইমেইল লগইনে প্রগ্রেস ক্লাউডে সংরক্ষণ করো। লগইন ছাড়াই সব পড়া যাবে।', noindex: true },
  { test: (path) => path.startsWith('/profile'), title: 'আমার প্রোফাইল — Minasan', description: 'নাম, প্রোফাইল ছবি, অ্যাপের ভাষা ও জাপান গন্তব্য পরিবর্তন করো।', noindex: true },
  { test: (path) => /^\/foisal420\/?$/.test(path), title: 'Minasan অ্যাডমিন', description: 'Minasan content administration', noindex: true },
];

function routeSeo(pathname) {
  const route = SEO.find((item) => item.test(pathname)) || SEO[0];
  const lesson = pathname.match(/^\/(?:lesson|textbook)\/(N5|N4)\/(\d+)/);
  if (lesson) {
    const [, level, number] = lesson;
    return {
      ...route,
      title: `Minna no Nihongo ${level} লেসন ${number} — শব্দ, বই ও অনুশীলন — Minasan`,
      description: `${level}-এর লেসন ${number}-এর জাপানি শব্দ, কানা, Romaji, বাংলা অর্থ, ব্যাকরণ, কথোপকথন ও কুইজ — Minasan-এ।`,
    };
  }
  const learn = pathname.match(/^\/learn\/(N5|N4)/);
  if (learn) {
    return {
      ...route,
      title: `JLPT ${learn[1]} জাপানি শব্দ — লেসন ১–২৫ — Minasan`,
      description: `Minna no Nihongo ${learn[1]}-এর ২৫টি লেসনের শব্দ কানা, Romaji ও বাংলা অর্থসহ দেখো, শোনো ও অনুশীলন করো।`,
    };
  }
  return route;
}

function setMeta(selector, attribute, value) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = document.createElement('meta');
    const [, key, name] = selector.match(/^meta\[(\w+)="([^"]+)"\]$/) || [];
    if (key && name) element.setAttribute(key, name);
    document.head.appendChild(element);
  }
  element.setAttribute(attribute, value);
}

function SeoManager() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  useEffect(() => {
    const route = routeSeo(pathname);
    const title = t(route.title);
    const description = t(route.description);
    document.title = title;
    setMeta('meta[name="description"]', 'content', description);
    setMeta('meta[name="robots"]', 'content', route.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    setMeta('meta[property="og:title"]', 'content', title);
    setMeta('meta[property="og:description"]', 'content', description);
    setMeta('meta[name="twitter:title"]', 'content', title);
    setMeta('meta[name="twitter:description"]', 'content', description);
    try {
      const canonical = `${window.location.origin}${pathname}`;
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', canonical);
      setMeta('meta[property="og:url"]', 'content', canonical);
    } catch { /* non-browser render */ }
  }, [pathname, t]);
  return null;
}

export default function App() {
  return (
    <LanguageProvider>
      <ProfileProvider>
        <ContentProvider>
          <OnboardingProvider>
            <SeoManager />
            <OnboardingGate>
              <ScrollToTop />
              <Routes>
                <Route element={<Layout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/lesson/:level/:n" element={<Lesson />} />
                  <Route path="/vocabulary" element={<Vocabulary />} />
                  <Route path="/vocabulary/:level" element={<Vocabulary />} />
                  <Route path="/n5" element={<Navigate to="/learn/N5/1" replace />} />
                  <Route path="/n4" element={<Navigate to="/learn/N4/1" replace />} />
                  <Route path="/learn/:level" element={<LevelWords />} />
                  <Route path="/learn/:level/:lesson" element={<LevelWords />} />
                  <Route path="/grammar" element={<Grammar />} />
                  <Route path="/textbook" element={<Textbook />} />
                  <Route path="/textbook/:level/:n" element={<Textbook />} />
                  <Route path="/conversation" element={<ConversationBook />} />
                  <Route path="/conversation/:level" element={<ConversationBook />} />
                  <Route path="/kana" element={<Kana />} />
                  <Route path="/kanji" element={<Kanji />} />
                  <Route path="/kanji/:level" element={<Kanji />} />
                  <Route path="/quiz" element={<Quiz />} />
                  <Route path="/quiz/:level" element={<Quiz />} />
                  <Route path="/quiz/:level/:mode" element={<Quiz />} />
                  <Route path="/mock-test" element={<MockTest />} />
                  <Route path="/mock-test/:level" element={<MockTest />} />
                  <Route path="/cards" element={<Flashcards />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route path="/profile" element={<Profile />} />
                  <Route path="/foisal420" element={<Admin />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Route>
              </Routes>
            </OnboardingGate>
          </OnboardingProvider>
        </ContentProvider>
      </ProfileProvider>
    </LanguageProvider>
  );
}
