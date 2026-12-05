import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5, N4 } from '../data/lessons';
import { buildMockTest, buildRandomQuiz } from '../lib/quiz';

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

function seededRandom(seed) {
  let value = seed;
  return () => {
    value |= 0;
    value = (value + 0x6D2B79F5) | 0;
    let t = Math.imul(value ^ (value >>> 15), 1 | value);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

beforeEach(() => {
  localStorage.clear();
  completeOnboardingForTests();
  vi.clearAllMocks();
});

describe('step-by-step learning flow', () => {
  it('opens level vocabulary from the N5/N4 choices on Home', async () => {
    await renderApp('/');
    fireEvent.click(screen.getByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ }));
    expect(await screen.findByText('N5 ・ লেসন অনুযায়ী শব্দ')).toBeInTheDocument();
    expect(screen.getByText('শব্দ ও বাংলা অর্থ')).toBeInTheDocument();
    expect(screen.getByText(/N5-এর 1,204টি শব্দ/)).toBeInTheDocument();
  });

  it('opens N4 vocabulary and remembers the selected level', async () => {
    await renderApp('/');
    fireEvent.click(screen.getByRole('button', { name: /N4 শব্দ দিয়ে শুরু/ }));
    expect(await screen.findByText('N4 ・ লেসন অনুযায়ী শব্দ')).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.level).toBe('N4');
    });
  });

  it('filters N4 vocabulary lesson by lesson', async () => {
    await renderApp('/vocabulary/N4');
    expect(await screen.findByText('N4 শব্দের অর্থ ・ たんごちょう')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /だい1か/ })[0]);
    expect(screen.getByText('mimasu')).toBeInTheDocument();
  });

  it('moves from vocabulary to the textbook with the next-step button', async () => {
    await renderApp('/vocabulary/N5');
    fireEvent.click(screen.getByRole('button', { name: /পরের ধাপ: বই/ }));
    expect(await screen.findByText('みんなの日本語 しょきゅう Ⅰ', {}, { timeout: 5000 })).toBeInTheDocument();
  });

  it('opens kana stroke order and hand-writing practice in a popup', async () => {
    await renderApp('/kana');
    expect(screen.getByText('Stroke order দেখো')).toBeInTheDocument();
    expect(screen.queryByText('নিজে লেখো ・ かいてみよう')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'あ ・ a' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('নিজে লেখো ・ かいてみよう')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('হাতে লেখার জায়গা')).toBeInTheDocument();
    expect(within(dialog).getByText(/লেখার মিল/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'পরের ধাপ' }));
    expect(within(dialog).getByText(/ধাপ 2/)).toBeInTheDocument();
  });

  it('opens level kanji readings, stroke order and writing practice in a popup', async () => {
    await renderApp('/kanji/N5');
    expect(screen.getByText(/N5-এর 120টি কাঞ্জি/)).toBeInTheDocument();
    expect(screen.queryByText('নিজে লেখো ・ かいてみよう')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 一 ・ এক' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getAllByText(/くんよみ/).length).toBeGreaterThan(0);
    expect(within(dialog).getByText('নিজে লেখো ・ かいてみよう')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('হাতে লেখার জায়গা')).toBeInTheDocument();
    expect(within(dialog).getByText(/লেখার মিল/)).toBeInTheDocument();
  });

  it('opens the lesson quiz directly from the lesson-wise quiz page', async () => {
    await renderApp('/quiz/N5');
    fireEvent.click(screen.getAllByRole('button', { name: /কুইজ শুরু/ })[0]);
    expect(await screen.findByText(/わたしは がくせいです/)).toBeInTheDocument();
    expect(screen.getByText(/🏆 স্কোর/)).toBeInTheDocument();
  });

  it('starts a newly generated random quiz', async () => {
    await renderApp('/quiz/N5/random');
    fireEvent.click(screen.getByRole('button', { name: /শুরু করো/ }));
    expect(screen.getByText(/N5 র‍্যান্ডম কুইজ/)).toBeInTheDocument();
    expect(screen.getByText(/1\/12/)).toBeInTheDocument();
    const firstQuestion = screen.getByRole('heading', { level: 4 }).textContent;
    fireEvent.click(screen.getAllByRole('button', { name: /^[A-D]\./ })[0]);
    fireEvent.click(screen.getByRole('button', { name: /পরের প্রশ্ন/ }));
    expect(screen.getByText(/2\/12/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 4 }).textContent).not.toBe(firstQuestion);
  });

  it('starts the N4 mock test with mixed sections', async () => {
    await renderApp('/mock-test/N4');
    expect(screen.getByText(/মোট ৩০টি প্রশ্ন/)).toBeInTheDocument();
    expect(screen.getByText(/সময় ৩০ মিনিট/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /মক টেস্ট শুরু/ }));
    expect(screen.getAllByText(/N4 মক টেস্ট/).length).toBeGreaterThan(0);
    expect(screen.getByText(/1\/30/)).toBeInTheDocument();

    for (let i = 0; i < 30; i += 1) {
      fireEvent.click(screen.getAllByRole('button', { name: /^[A-D]\./ })[0]);
      fireEvent.click(screen.getByRole('button', { name: i === 29 ? /ফলাফল দেখো/ : /পরের প্রশ্ন/ }));
    }
    expect(screen.getByText(/ফলাফল/)).toBeInTheDocument();
    expect(screen.getByText(/পাস মার্ক 70%/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /নতুন প্রশ্নে আবার/ })).toBeInTheDocument();
  });
});

describe('quiz generation', () => {
  it('creates valid random quizzes with fresh questions for each seed', async () => {
    const first = buildRandomQuiz({ level: 'N5', data: { N5, N4 }, rng: seededRandom(11) });
    const second = buildRandomQuiz({ level: 'N5', data: { N5, N4 }, rng: seededRandom(98765) });
    expect(first).toHaveLength(12);
    expect(second).toHaveLength(12);
    expect(first.map((q) => q.prompt)).not.toEqual(second.map((q) => q.prompt));
    [...first, ...second].forEach((question) => {
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.answer).toBeGreaterThanOrEqual(0);
      expect(question.answer).toBeLessThan(question.options.length);
    });
  });

  it('builds a 25-question mock test with kana, kanji, vocabulary and grammar', async () => {
    const test = buildMockTest({ level: 'N4', data: { N5, N4 }, rng: seededRandom(42) });
    expect(test).toHaveLength(25);
    expect(new Set(test.map((q) => q.category))).toEqual(new Set(['かな', 'かんじ', 'たんご', 'ぶんぽう']));
    test.forEach((question) => expect(question.options[question.answer]).toBeTruthy());
  });
});

describe('production safety', () => {
  it('keeps the app in local mode when the Supabase URL is malformed', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SUPABASE_URL', 'not-a-valid-url');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-key');
    const mod = await import('../lib/supabase');
    expect(mod.supabaseEnabled).toBe(false);
    expect(await mod.getSupabase()).toBe(null);
    expect(mod.supabaseConfigError).toBeTruthy();
    vi.unstubAllEnvs();
  });

  it('lazy-loads the Supabase client only after a valid config is present', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_SUPABASE_URL', 'https://example.supabase.co');
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'test-key');
    const mod = await import('../lib/supabase');
    expect(mod.supabaseEnabled).toBe(true);
    const client = await mod.getSupabase();
    expect(client).toBeTruthy();
    expect(typeof client.auth.signInWithOAuth).toBe('function');
    vi.unstubAllEnvs();
  });
});
