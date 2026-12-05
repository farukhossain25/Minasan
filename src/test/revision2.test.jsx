import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5 } from '../data/lessons';
import { kanaOf } from '../lib/japanese';
import { spokenMeaning } from '../lib/speechText';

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

function speechTexts() {
  return window.speechSynthesis.speak.mock.calls.map((call) => call[0].text);
}

beforeEach(() => {
  localStorage.clear();
  completeOnboardingForTests();
  vi.clearAllMocks();
});

describe('professional header, kanji popup and optional auth revision', () => {
  it('keeps Home minimal with only N5 and N4 study choices', async () => {
    await renderApp('/');
    expect(screen.getByRole('link', { name: 'মিনাসান হোম' })).toBeInTheDocument();
    const main = screen.getByRole('main');
    expect(within(main).getByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ })).toBeInTheDocument();
    expect(within(main).getByRole('button', { name: /N4 শব্দ দিয়ে শুরু/ })).toBeInTheDocument();
    expect(within(main).queryByRole('button', { name: /কথোপকথন/ })).not.toBeInTheDocument();
    expect(within(main).queryByRole('button', { name: /টেক্সটবুক/ })).not.toBeInTheDocument();
    expect(within(main).getByText(/লগইন ছাড়াই শেখা যাবে/)).toBeInTheDocument();
  });

  it('opens kanji writing, practice and examples in a popup and advances sequentially', async () => {
    await renderApp('/kanji/N5');
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 一 ・ এক' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('ধাপে ধাপে লেখার প্রক্রিয়া')).toBeInTheDocument();
    expect(within(dialog).getByText('নিজে লেখো ・ かいてみよう')).toBeInTheDocument();
    expect(within(dialog).getByText('শব্দ ও উদাহরণ ・ このかんじをつかったことば')).toBeInTheDocument();
    expect(within(dialog).getByLabelText('হাতে লেখার জায়গা')).toBeInTheDocument();
    expect(within(dialog).getByText(/1\/120/)).toBeInTheDocument();

    fireEvent.click(within(dialog).getByRole('button', { name: /শিখে পরের কাঞ্জি/ }));
    expect(await within(dialog).findByText('দুই')).toBeInTheDocument();
    expect(within(dialog).getByText(/2\/120/)).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.kanjiLearned.N5['一']).toBe(true);
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('offers Google auth while keeping the app usable without login', async () => {
    await renderApp('/auth');
    expect(screen.getByRole('button', { name: /Google দিয়ে সাইন আপ \/ লগইন/ })).toBeInTheDocument();
    expect(screen.getByText(/লগইন একদম ঐচ্ছিক/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /লগইন ছাড়াই পড়ি/ })).toBeInTheDocument();
  });
});

describe('learner-friendly speech', () => {
  it('reads only one clear meaning when a word has several equivalents', async () => {
    expect(spokenMeaning('house, home')).toBe('house');
    expect(spokenMeaning('home/house')).toBe('home');
    expect(spokenMeaning('বাড়ি, বাসা')).toBe('বাড়ি');
    expect(spokenMeaning("teacher, instructor (not used when referring to one's own job)")).toBe('teacher');
    expect(spokenMeaning('নমস্কার, আমি মারিয়া। ব্রাজিল থেকে এসেছি।')).toBe('নমস্কার, আমি মারিয়া। ব্রাজিল থেকে এসেছি।');
  });
});

describe('conversation-book auto-read continuation', () => {
  it('opens the next conversation automatically after one finishes', async () => {
    localStorage.setItem('minasan_progress_v1', JSON.stringify({ autoRead: true, level: 'N5' }));
    await renderApp('/conversation/N5');
    await waitFor(() => expect(speechTexts()).toContain(N5[0].d[0][0]));
    const secondLessonTitle = kanaOf(N5[1].jp, N5[1].jr);
    await waitFor(() => expect(speechTexts().some((text) => text.includes(secondLessonTitle))).toBe(true), { timeout: 9000 });
    expect(screen.getByText('だい2か')).toBeInTheDocument();
  }, 15000);
});