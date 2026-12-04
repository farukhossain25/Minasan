import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Lesson from './pages/Lesson';
import Vocabulary from './pages/Vocabulary';
import LevelWords from './pages/LevelWords';
import Grammar from './pages/Grammar';
import Textbook from './pages/Textbook';
import ConversationBook from './pages/ConversationBook';
import Kana from './pages/Kana';
import Kanji from './pages/Kanji';
import Quiz from './pages/Quiz';
import MockTest from './pages/MockTest';
import Flashcards from './pages/Flashcards';
import Auth from './pages/Auth';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
