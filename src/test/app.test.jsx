import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5, N4 } from '../data/lessons';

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
  document.documentElement.classList.remove('dark');
});

describe('Minasan React app', () => {
  it('renders dashboard with full lesson vocabulary counts', async () => {
    await renderApp('/');
    expect(screen.getAllByText(/জাপানি শেখো/).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /N4 শব্দ দিয়ে শুরু/ })).toBeInTheDocument();
    expect(screen.getByText('২,৬৯২')).toBeInTheDocument();
  });

  it('opens a dedicated lesson page with all vocabulary and tabs', async () => {
    await renderApp('/lesson/N5/1');
    expect(await screen.findByText(/সব লেসন/)).toBeInTheDocument();
    expect(screen.getAllByText('たんご').length).toBeGreaterThan(0);
    expect(screen.getByText(/মোট/)).toHaveTextContent('47');
    expect(screen.getByText('watashi')).toBeInTheDocument();
    expect(screen.getByText('আমি')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /かいわ/ }));
    expect(screen.getByText(/ブラジルから きました/)).toBeInTheDocument();
    expect(screen.getByText(/burajiru kara kimashita/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /ぶんけい・れいぶん/ }));
    expect(screen.getAllByText(/N1 wa N2 desu/).length).toBeGreaterThan(0);
  });

  it('keeps N4 lesson mapping and vocabulary', async () => {
    await renderApp('/lesson/N4/1');
    expect(screen.getByText('かのうけい')).toBeInTheDocument();
    expect(screen.getByText('kanoukei')).toBeInTheDocument();
    expect(screen.getByText(/মোট/)).toHaveTextContent('62');
    expect(screen.getByText(/মোট/).parentElement).toHaveTextContent('たんご');
  });

  it('searches vocabulary in romaji and filters favorites', async () => {
    await renderApp('/vocabulary');
    const input = screen.getByPlaceholderText(/শব্দ, Romaji/);
    fireEvent.change(input, { target: { value: 'watashi' } });
    expect(screen.getAllByText('watashi').length).toBeGreaterThan(0);
    expect(screen.getAllByText('আমি').length).toBeGreaterThan(0);
    fireEvent.change(input, { target: { value: 'zzzznotaword' } });
    expect(screen.getByText(/কিছু পাওয়া যায়নি/)).toBeInTheDocument();
  });

  it('renders Minna-style textbook sections and auto-read', async () => {
    await renderApp('/textbook/N5/1');
    expect(screen.getByText('みんなの日本語 しょきゅう Ⅰ')).toBeInTheDocument();
    ['たんご', 'ぶんけい', 'れいぶん', 'かいわ', 'ぶんぽう', 'れんしゅう'].forEach((section) => {
      expect(screen.getAllByText(section).length).toBeGreaterThan(0);
    });
    expect(screen.getByText(/পুরো পাতা অটো-রিডিং/)).toBeInTheDocument();
  });

  it('toggles light/dark theme', async () => {
    await renderApp('/');
    const toggle = screen.getByTitle('ライト / ダーク');
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('answers quiz and saves progress', async () => {
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getByRole('button', { name: /れんしゅう/ }));
    const correct = await screen.findByRole('button', { name: 'আমি ছাত্র' });
    fireEvent.click(correct);
    expect(screen.getByText(/がくせい = ছাত্র/)).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.quiz.N5[1][0]).toBe(true);
    });
  });

  it('auto-reading speaks Japanese word then the direct Bangla meaning', async () => {
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getByRole('button', { name: /সব শব্দ \+ সরাসরি বাংলা অর্থ/ }));
    await waitFor(() => {
      const texts = window.speechSynthesis.speak.mock.calls.map((call) => call[0].text);
      expect(texts).toContain('わたし');
      expect(texts).toContain('আমি');
      expect(texts.some((text) => text.startsWith('মানে '))).toBe(false);
    });
  });

  it('data has 50 lessons, 2692 words and 4-line dialogues', async () => {
    expect(N5).toHaveLength(25);
    expect(N4).toHaveLength(25);
    const total = [...N5, ...N4].reduce((sum, l) => sum + l.v.length, 0);
    expect(total).toBe(2692);
    expect([...N5, ...N4].every((l) => l.d.length === 4 && l.d.every((line) => line.length === 3))).toBe(true);
    expect([...N5, ...N4].every((l) => l.v.every((w) => w[3]))).toBe(true);
  });
});
