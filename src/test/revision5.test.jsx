import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { existsSync, readFileSync } from 'node:fs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import QuizRunner from '../components/QuizRunner';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { CONTENT_STORAGE_KEY, DEFAULT_PREFECTURES, DEFAULT_SETTINGS } from '../context/ContentContext';
import { N4, N5 } from '../data/lessons';
import { buildMockTest } from '../lib/quiz';
import { meaningForSpeech } from '../lib/speechText';
import { completeOnboardingForTests, resetOnboardingForTests } from './helpers';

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
  return view;
}

beforeEach(() => {
  localStorage.clear();
  completeOnboardingForTests();
  vi.clearAllMocks();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('direct meaning narration', () => {
  it('never inserts the spoken connector mane before a meaning', () => {
    expect(meaningForSpeech('আমি')).toBe('আমি');
    expect(meaningForSpeech('I, me')).toBe('I');
    expect(meaningForSpeech('')).toBe('');
  });
});

describe('first-run destination and video gate', () => {
  it('selects a prefecture, plays its configured video, then unlocks the app', async () => {
    const tokyo = {
      ...DEFAULT_PREFECTURES[0],
      videoUrl: 'https://cdn.example.com/tokyo-intro.mp4',
      videos: [{ id: 'tokyo-intro', title: 'Tokyo intro', url: 'https://cdn.example.com/tokyo-intro.mp4' }],
    };
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify({
      version: 1,
      documents: {
        prefectures: [tokyo],
        settings: DEFAULT_SETTINGS,
      },
    }));
    resetOnboardingForTests();
    await renderApp('/');

    expect(screen.getByRole('heading', { name: 'জাপানে তোমার গন্তব্য বাছো' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'টোকিও গন্তব্য নির্বাচন করো' }));

    const video = document.getElementById('prefecture-video');
    expect(video?.tagName).toBe('VIDEO');
    expect(video).toHaveAttribute('src', 'https://cdn.example.com/tokyo-intro.mp4');
    expect(screen.queryByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).not.toBeInTheDocument();

    fireEvent.ended(video);
    expect(await screen.findByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).toBeInTheDocument();
    const saved = JSON.parse(localStorage.getItem('minasan_onboarding_v1'));
    expect(saved.prefectureId).toBe('tokyo');
    expect(saved.completedAt).toBeTruthy();
  });
});

describe('secret admin route and CRUD controls', () => {
  it('opens admin only at /foisal420, not at /admin', async () => {
    await renderApp('/foisal420');
    expect(await screen.findByRole('heading', { name: 'Minasan অ্যাডমিন প্যানেল' })).toBeInTheDocument();
  });

  it('does not expose an admin panel at /admin', async () => {
    await renderApp('/admin');
    await waitFor(() => expect(screen.getByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).toBeInTheDocument());
    expect(screen.queryByRole('heading', { name: 'Minasan অ্যাডমিন প্যানেল' })).not.toBeInTheDocument();
  });

  it('adds and saves a new prefecture from the admin panel', async () => {
    await renderApp('/foisal420');
    const nav = await screen.findByRole('navigation', { name: 'অ্যাডমিন বিভাগ' });
    fireEvent.click(within(nav).getByRole('button', { name: /গন্তব্য ও ভিডিও/ }));
    fireEvent.click(await screen.findByRole('button', { name: /গন্তব্য যোগ/ }));
    const names = screen.getAllByLabelText('বাংলা নাম');
    fireEvent.change(names[names.length - 1], { target: { value: 'ওসাকা' } });
    fireEvent.click(screen.getByRole('button', { name: /সব গন্তব্য ও ভিডিও সংরক্ষণ/ }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.prefectures.some((item) => item.nameBn === 'ওসাকা')).toBe(true);
    });
  });

  it('adds and removes a configured destination video', async () => {
    await renderApp('/foisal420');
    const nav = await screen.findByRole('navigation', { name: 'অ্যাডমিন বিভাগ' });
    fireEvent.click(within(nav).getByRole('button', { name: /গন্তব্য ও ভিডিও/ }));
    fireEvent.click((await screen.findAllByRole('button', { name: /ভিডিও যোগ/ }))[0]);
    fireEvent.change(await screen.findByLabelText('ভিডিও URL'), { target: { value: 'https://cdn.example.com/kyoto.mp4' } });
    fireEvent.click(screen.getByRole('button', { name: /সব গন্তব্য ও ভিডিও সংরক্ষণ/ }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.prefectures[0].videos[0].url).toBe('https://cdn.example.com/kyoto.mp4');
    });
    fireEvent.click(screen.getByRole('button', { name: 'ভিডিও 1 মুছে ফেলো' }));
    fireEvent.click(screen.getByRole('button', { name: /সব গন্তব্য ও ভিডিও সংরক্ষণ/ }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.prefectures[0].videos).toHaveLength(0);
    });
  });

  it('adds and removes lesson content rows before saving', async () => {
    await renderApp('/foisal420');
    const nav = await screen.findByRole('navigation', { name: 'অ্যাডমিন বিভাগ' });
    fireEvent.click(within(nav).getByRole('button', { name: /লেসন ও শব্দ/ }));
    const originalCount = N5[0].v.length;
    fireEvent.click((await screen.findAllByRole('button', { name: 'নতুন সারি যোগ' }))[0]);
    fireEvent.click(screen.getByRole('button', { name: 'লেসন কনটেন্ট সংরক্ষণ' }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.lessons.N5[0].v).toHaveLength(originalCount + 1);
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'শেষ সারি মুছে ফেলো' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'লেসন কনটেন্ট সংরক্ষণ' }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.lessons.N5[0].v).toHaveLength(originalCount);
    });
  });

  it('changes the timed mock test settings from admin', async () => {
    await renderApp('/foisal420');
    const nav = await screen.findByRole('navigation', { name: 'অ্যাডমিন বিভাগ' });
    fireEvent.click(within(nav).getByRole('button', { name: 'মক টেস্ট' }));
    const count = await screen.findByLabelText('প্রশ্ন সংখ্যা');
    fireEvent.change(count, { target: { value: '40' } });
    fireEvent.click(screen.getByRole('button', { name: 'পরিবর্তন সংরক্ষণ' }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.settings.mockTest.questionCount).toBe(40);
    });
  });
});

describe('hard timed mock tests', () => {
  it('builds a harder 30-question mixed mock with valid answers', () => {
    const questions = buildMockTest({ level: 'N5', data: { N5, N4 }, count: 30, difficulty: 'hard', rng: () => 0.42 });
    expect(questions).toHaveLength(30);
    expect(new Set(questions.map((question) => question.category))).toEqual(new Set(['かな', 'かんじ', 'たんご', 'ぶんぽう']));
    questions.forEach((question) => {
      expect(question.options.length).toBeGreaterThanOrEqual(2);
      expect(question.options[question.answer]).toBeTruthy();
    });
  });

  it('auto-submits when the allotted time expires', () => {
    vi.useFakeTimers();
    const question = {
      id: 'timer-q',
      category: 'たんご',
      prompt: 'テスト',
      options: ['A', 'B', 'C', 'D'],
      answer: 0,
      explanation: 'test',
      source: 'test',
    };
    render(<QuizRunner questions={[question]} title="টাইমার টেস্ট" durationSeconds={1} revealAnswers={false} />);
    expect(screen.getByRole('timer')).toHaveTextContent('00:01');
    act(() => { vi.advanceTimersByTime(1200); });
    expect(screen.getByText(/সময় শেষ!/)).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
  });
});

describe('offline PWA assets', () => {
  it('ships a manifest, service worker, offline page and icons', () => {
    expect(existsSync('public/manifest.webmanifest')).toBe(true);
    expect(existsSync('public/sw.js')).toBe(true);
    expect(existsSync('public/offline.html')).toBe(true);
    expect(existsSync('public/icons/icon-512.svg')).toBe(true);
    expect(existsSync('public/icons/icon-192.png')).toBe(true);
    expect(existsSync('public/icons/icon-512.png')).toBe(true);
    const manifest = JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8'));
    expect(manifest.display).toBe('standalone');
    expect(manifest.start_url).toBe('/');
    expect(readFileSync('public/sw.js', 'utf8')).toContain('caches.open');
  });
});

describe('admin content visibility', () => {
  it('hides a selected word throughout learning pages without deleting it', async () => {
    const first = N5[0].v[0][0];
    localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify({
      version: 1,
      documents: {
        hidden_content: [`N5:1:vocab:0`],
      },
    }));
    await renderApp('/learn/N5/1');
    expect(await screen.findByText(N5[0].v[1][0])).toBeInTheDocument();
    expect(screen.queryByText(first)).not.toBeInTheDocument();
  });

  it('hides and restores content from the admin visibility manager', async () => {
    await renderApp('/foisal420');
    const nav = await screen.findByRole('navigation', { name: 'অ্যাডমিন বিভাগ' });
    fireEvent.click(within(nav).getByRole('button', { name: /কনটেন্ট দৃশ্যমানতা/ }));
    const hide = await screen.findByRole('button', { name: `${N5[0].v[0][0]} লুকাও` });
    fireEvent.click(hide);
    fireEvent.click(screen.getByRole('button', { name: 'দৃশ্যমানতা সংরক্ষণ' }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.hidden_content).toContain('N5:1:vocab:0');
    });
    fireEvent.click(screen.getByRole('button', { name: `${N5[0].v[0][0]} দেখাও` }));
    fireEvent.click(screen.getByRole('button', { name: 'দৃশ্যমানতা সংরক্ষণ' }));
    await waitFor(() => {
      const raw = JSON.parse(localStorage.getItem(CONTENT_STORAGE_KEY));
      expect(raw.documents.hidden_content).not.toContain('N5:1:vocab:0');
    });
  });
});
