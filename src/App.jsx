import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Lesson from './pages/Lesson';
import Vocabulary from './pages/Vocabulary';
import Grammar from './pages/Grammar';
import Textbook from './pages/Textbook';
import Kana from './pages/Kana';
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
          <Route path="/grammar" element={<Grammar />} />
          <Route path="/textbook" element={<Textbook />} />
          <Route path="/textbook/:level/:n" element={<Textbook />} />
          <Route path="/kana" element={<Kana />} />
          <Route path="/cards" element={<Flashcards />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </>
  );
}
