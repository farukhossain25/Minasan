import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';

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

describe('kana-first navigation revision', () => {
  it('moves categories into the left menu and replaces the book shortcut with Kana', async () => {
    await renderApp('/');
    const header = document.querySelector('header');
    expect(within(header).queryByText('শব্দ')).not.toBeInTheDocument();
    expect(within(header).queryByText('単語')).not.toBeInTheDocument();
    expect(header.querySelector('a[href="/kanji/N5"]')).toBeFalsy();

    fireEvent.click(within(header).getByRole('button', { name: 'ক্যাটাগরি মেনু খুলুন' }));
    const menu = await screen.findByRole('dialog', { name: 'ক্যাটাগরি' });
    expect(within(menu).getAllByText('কাঞ্জি').length).toBeGreaterThan(0);
    expect(within(menu).getAllByText('কানা').length).toBeGreaterThan(0);
    expect(menu.querySelector('a[href="/kanji/N5"]')).toBeTruthy();
    expect(menu.querySelector('a[href="/kana"]')).toBeTruthy();
    expect(menu.querySelector('a[href^="/textbook/"]')).toBeTruthy();
    expect(screen.queryByText(/AI system/i)).not.toBeInTheDocument();
  });

  it('opens N5 as a dedicated lesson-by-lesson vocabulary page', async () => {
    await renderApp('/');
    fireEvent.click(screen.getByRole('button', { name: /N5 শব্দ দিয়ে শুরু/ }));
    expect(await screen.findByText('N5 ・ লেসন অনুযায়ী শব্দ')).toBeInTheDocument();
    expect(screen.getByText(/N5-এর 1,204টি শব্দ/)).toBeInTheDocument();
    expect(screen.getByText('শব্দ ও বাংলা অর্থ')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /だい1か/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('button', { name: /だい25か/ }).length).toBeGreaterThan(0);
    expect(screen.getByText('わたし')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: /だい2か/ })[0]);
    expect(await screen.findByText('これ')).toBeInTheDocument();
  });

  it('shows kana first and can reveal the optional Kanji spelling', async () => {
    await renderApp('/lesson/N5/1');
    expect(screen.getAllByText('せんせい').length).toBeGreaterThan(0);
    expect(screen.queryByText(/先生/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'かな' }));
    expect(screen.getAllByText(/先生/).length).toBeGreaterThan(0);
    fireEvent.click(screen.getByRole('button', { name: 'かんじ' }));
    expect(screen.queryByText(/先生/)).not.toBeInTheDocument();
  });

  it('uses hiragana/katakana for instructional labels', async () => {
    await renderApp('/textbook/N5/1');
    const text = document.body.textContent;
    expect(text).toContain('きょうかしょ');
    expect(text).toContain('ぶんけい');
    expect(text).toContain('れいぶん');
    expect(text).not.toContain('教科書');
    expect(text).not.toContain('文型');
    expect(text).not.toContain('例文');
  });

  it('teaches kanji with a memory hook, stroke order and writing steps in the popup', async () => {
    await renderApp('/kanji/N5');
    expect(screen.getByText(/কাঞ্জি ・ かんじのかきかた/)).toBeInTheDocument();
    expect(screen.getByText(/কাঞ্জি মাথায় ঢোকানোর ৪ ধাপ/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 一 ・ এক' }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/মনে রাখার কৌশল/)).toBeInTheDocument();
    expect(within(dialog).getAllByText(/くんよみ/).length).toBeGreaterThan(0);
    expect(within(dialog).getByText('নিজে লেখো ・ かいてみよう')).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: /না দেখে লেখো/ })).toBeInTheDocument();
    expect(within(dialog).getByLabelText('হাতে লেখার জায়গা')).toBeInTheDocument();
  });
});
