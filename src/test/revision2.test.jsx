import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5 } from '../data/lessons';
import { kanaOf } from '../lib/japanese';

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

function speechTexts() {
  return window.speechSynthesis.speak.mock.calls.map((call) => call[0].text);
}

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('professional header, kanji popup and optional auth revision', () => {
  it('shows a polished home path with kanji and conversation book shortcuts', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: 'মিনাসান হোম' })).toBeInTheDocument();
    expect(screen.getByText('ধাপে ধাপে শেখার পথ')).toBeInTheDocument();
    expect(screen.getByText('কাঞ্জি ・ মনে রাখা ও লেখা')).toBeInTheDocument();
    expect(screen.getByText(/লগইন ছাড়াই শেখা যাবে/)).toBeInTheDocument();
  });

  it('opens kanji writing, practice and examples in a popup and advances sequentially', async () => {
    renderApp('/kanji/N5');
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 一 ・ এক' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('ধাপে ধাপে লেখার প্রক্রিয়া')).toBeInTheDocument();
    expect(within(dialog).getByText('নিজে লেখো ・ かいてみよう')).toBeInTheDocument();
    expect(within(dialog).getByText('শব্দ ও উদাহরণ ・ このかんじをつかったことば')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('হাতে লেখার জায়গা')).toBeInTheDocument();
    expect(within(dialog).getByText(/1\/79/)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /শিখে পরের কাঞ্জি/ }));
    expect(await within(dialog).findByText('সাত')).toBeInTheDocument();
    expect(within(dialog).getByText(/2\/79/)).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.kanjiLearned.N5['一']).toBe(true);
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('offers Google auth while keeping the app usable without login', () => {
    renderApp('/auth');
    expect(screen.getByRole('button', { name: /Google দিয়ে সাইন আপ \/ লগইন/ })).toBeInTheDocument();
    expect(screen.getByText(/লগইন একদম ঐচ্ছিক/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /লগইন ছাড়াই পড়ি/ })).toBeInTheDocument();
  });
});

describe('conversation-book auto-read continuation', () => {
  it('opens the next conversation automatically after one finishes', async () => {
    localStorage.setItem('minasan_progress_v1', JSON.stringify({ autoRead: true, level: 'N5' }));
    renderApp('/conversation/N5');
    await waitFor(() => expect(speechTexts()).toContain(N5[0].d[0][0]));
    const secondLessonTitle = kanaOf(N5[1].jp, N5[1].jr);
    await waitFor(() => expect(speechTexts().some((text) => text.includes(secondLessonTitle))).toBe(true), { timeout: 9000 });
    expect(screen.getByText('だい2か')).toBeInTheDocument();
  }, 15000);
});