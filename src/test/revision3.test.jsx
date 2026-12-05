import { act } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { KANJI } from '../data/kanji';
import { KANJI_EXAMPLES } from '../data/kanjiExamples';
import { KANJI_STROKES } from '../data/kanjiStrokes';
import { N5 } from '../data/lessons';
import { memoryFor } from '../data/kanjiMemory';

async function renderApp(route = '/') {
  const view = render(
    <MemoryRouter initialEntries={[route]}>
      <ProgressProvider>
        <SpeechProvider>
          <App />
        </SpeechProvider>
      </ProgressProvider>
    </MemoryRouter>,
  );
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 0)); });
  await waitFor(() => {
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryAllByRole('heading').length).toBeGreaterThan(0);
  });
  return view;
}

beforeEach(() => {
  localStorage.clear();
  completeOnboardingForTests();
  vi.clearAllMocks();
});

describe('120 Minna no Nihongo N5 kanji', () => {
  it('contains 120 unique kanji with complete learning metadata', () => {
    expect(KANJI.N5).toHaveLength(120);
    expect(new Set(KANJI.N5.map((item) => item.k)).size).toBe(120);
    KANJI.N5.forEach((item) => {
      expect(item.bn).toBeTruthy();
      expect(item.stroke).toBeGreaterThan(0);
      expect(KANJI_STROKES[item.k]?.s?.length).toBe(item.stroke);
      expect(memoryFor(item).length).toBeGreaterThan(10);
    });
  });

  it('has an example for every N5 kanji, including kana-written vocabulary', () => {
    KANJI.N5.forEach((item) => {
      const inLessons = N5.some((lesson) => lesson.v.some((word) => word[0].includes(item.k)));
      if (!inLessons) expect(KANJI_EXAMPLES[item.k]?.length).toBeGreaterThan(0);
    });
  });

  it('shows the full 120-card N5 sequence in the Kanji page', async () => {
    await renderApp('/kanji/N5');
    expect(screen.getByText(/N5-এর 120টি কাঞ্জি/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'কাঞ্জি 私 ・ আমি, ব্যক্তিগত' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'কাঞ্জি 曜 ・ সপ্তাহের বার' })).toBeInTheDocument();
  });
});

describe('route SEO', () => {
  it('sets a specific title and description for the 120-kanji page', async () => {
    await renderApp('/kanji/N5');
    await waitFor(() => expect(document.title).toContain('১২০টি কাঞ্জি'));
    expect(document.head.querySelector('meta[name="description"]')?.content).toContain('stroke order');
    expect(document.head.querySelector('link[rel="canonical"]')?.href).toContain('/kanji/N5');
  });

  it('marks the optional account page as noindex', async () => {
    await renderApp('/auth');
    await waitFor(() => expect(document.head.querySelector('meta[name="robots"]')?.content).toBe('noindex, nofollow'));
  });
});