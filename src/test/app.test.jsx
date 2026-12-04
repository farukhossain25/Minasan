import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5, N4 } from '../data/lessons';

function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <ProgressProvider>
        <SpeechProvider>
          <App />
        </SpeechProvider>
      </ProgressProvider>
    </MemoryRouter>,
  );
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  document.documentElement.classList.remove('dark');
});

describe('Minasan React app', () => {
  it('renders dashboard with full lesson vocabulary counts', () => {
    renderApp('/');
    expect(screen.getAllByText(/জাপানি শেখো/).length).toBeGreaterThan(0);
    expect(screen.getAllByText('だい1か').length).toBeGreaterThan(0);
    expect(screen.getByText('たんご 47')).toBeInTheDocument();
    expect(screen.getByText('たんご 68')).toBeInTheDocument();
    expect(screen.getByText(/2,692টি শব্দ/)).toBeInTheDocument();
  });

  it('opens a dedicated lesson page with all vocabulary and tabs', async () => {
    renderApp('/lesson/N5/1');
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

  it('keeps N4 lesson mapping and vocabulary', () => {
    renderApp('/lesson/N4/1');
    expect(screen.getByText('かのうけい')).toBeInTheDocument();
    expect(screen.getByText('kanoukei')).toBeInTheDocument();
    expect(screen.getByText(/মোট/)).toHaveTextContent('62');
    expect(screen.getByText(/মোট/).parentElement).toHaveTextContent('たんご');
  });

  it('searches vocabulary in romaji and filters favorites', () => {
    renderApp('/vocabulary');
    const input = screen.getByPlaceholderText(/শব্দ, Romaji/);
    fireEvent.change(input, { target: { value: 'watashi' } });
    expect(screen.getAllByText('watashi').length).toBeGreaterThan(0);
    expect(screen.getAllByText('আমি').length).toBeGreaterThan(0);
    fireEvent.change(input, { target: { value: 'zzzznotaword' } });
    expect(screen.getByText(/কিছু পাওয়া যায়নি/)).toBeInTheDocument();
  });

  it('renders Minna-style textbook sections and auto-read', () => {
    renderApp('/textbook/N5/1');
    expect(screen.getByText('みんなの日本語 しょきゅう Ⅰ')).toBeInTheDocument();
    ['たんご', 'ぶんけい', 'れいぶん', 'かいわ', 'ぶんぽう', 'れんしゅう'].forEach((section) => {
      expect(screen.getAllByText(section).length).toBeGreaterThan(0);
    });
    expect(screen.getByText(/পুরো পাতা অটো-রিডিং/)).toBeInTheDocument();
  });

  it('toggles light/dark theme', () => {
    renderApp('/');
    const toggle = screen.getByTitle('ライト / ダーク');
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(toggle);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('answers quiz and saves progress', async () => {
    renderApp('/lesson/N5/1');
    fireEvent.click(screen.getByRole('button', { name: /れんしゅう/ }));
    const correct = await screen.findByRole('button', { name: 'আমি ছাত্র' });
    fireEvent.click(correct);
    expect(screen.getByText(/がくせい = ছাত্র/)).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.quiz.N5[1][0]).toBe(true);
    });
  });

  it('auto-reading speaks Japanese word then mane + Bangla meaning', async () => {
    renderApp('/lesson/N5/1');
    fireEvent.click(screen.getByRole('button', { name: /সব শব্দ \+ বাংলা অর্থ/ }));
    await waitFor(() => {
      const texts = window.speechSynthesis.speak.mock.calls.map((call) => call[0].text);
      expect(texts).toContain('わたし');
      expect(texts).toContain('মানে আমি');
    });
  });

  it('data has 50 lessons, 2692 words and 4-line dialogues', () => {
    expect(N5).toHaveLength(25);
    expect(N4).toHaveLength(25);
    const total = [...N5, ...N4].reduce((sum, l) => sum + l.v.length, 0);
    expect(total).toBe(2692);
    expect([...N5, ...N4].every((l) => l.d.length === 4 && l.d.every((line) => line.length === 3))).toBe(true);
    expect([...N5, ...N4].every((l) => l.v.every((w) => w[3]))).toBe(true);
  });
});
