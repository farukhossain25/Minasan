import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N4, N5 } from '../data/lessons';
import { KANJI } from '../data/kanji';
import { KANJI_EXAMPLES } from '../data/kanjiExamples';
import { STORE_KEY, hasWordMark, legacyWordKey, loadProgress, wordKey } from '../lib/utils';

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

describe('professional redesign regressions', () => {
  it('sanitizes malformed persisted progress instead of trusting storage', () => {
    localStorage.setItem(STORE_KEY, JSON.stringify({
      level: 'N9',
      theme: 'neon',
      speed: 99,
      book: { N5: 999 },
      quiz: [],
      fav: 'bad',
      streak: { count: -50 },
    }));
    const progress = loadProgress();
    expect(progress.level).toBe('N5');
    expect(progress.theme).toBe('light');
    expect(progress.speed).toBe(1);
    expect(progress.book.N5).toBe(1);
    expect(progress.quiz).toEqual({ N5: {}, N4: {} });
    expect(progress.fav).toEqual({});
    expect(progress.streak.count).toBe(0);
  });

  it('keeps vocabulary batched and preserves search and favorites', async () => {
    await renderApp('/vocabulary/N5');
    expect(document.querySelectorAll('.cv-auto').length).toBe(120);

    fireEvent.change(screen.getByRole('searchbox', { name: 'শব্দভান্ডারে খোঁজো' }), { target: { value: 'watashi' } });
    expect((await screen.findAllByText('watashi')).length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.cv-auto').length).toBeLessThan(120);

    const favorite = screen.getAllByRole('button', { name: 'প্রিয়তে যোগ করো' })[0];
    fireEvent.click(favorite);
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      expect(Object.values(saved.fav)).toContain(true);
    });

    fireEvent.click(screen.getByRole('button', { name: 'প্রিয়', exact: true }));
    expect((await screen.findAllByText('watashi')).length).toBeGreaterThan(0);
  });

  it('keeps kanji example readings horizontal and restores dialog focus', async () => {
    await renderApp('/kanji/N5');
    const trigger = screen.getByRole('button', { name: 'কাঞ্জি 一 ・ এক' });
    trigger.focus();
    fireEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');

    const example = dialog.querySelector('.kanji-example');
    expect(example).toBeTruthy();
    expect(example.querySelector('.kanji-example__jp')).toBeInTheDocument();
    const romaji = example.querySelector('.kanji-example__romaji');
    expect(romaji).toHaveClass('romaji');
    expect(romaji).not.toHaveClass('wrap-anywhere');
    expect(example.querySelector('.kanji-example__meaning')).toBeInTheDocument();
    expect(example.querySelectorAll('.badge').length).toBeGreaterThanOrEqual(2);
    expect(within(example).getByRole('button', { name: 'hitoride শোনো' })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('restarts stroke playback when auto is pressed on the final step', async () => {
    await renderApp('/kanji/N5');
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 二 ・ দুই' }));
    const dialog = await screen.findByRole('dialog');
    fireEvent.click(within(dialog).getByRole('button', { name: /পরের ধাপ/ }));
    expect(within(dialog).getByText(/ধাপ 2/)).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole('button', { name: 'stroke animation চালাও' }));
    expect(within(dialog).getByText(/ধাপ 1/)).toBeInTheDocument();
  });

  it('flips flashcards and stores known words', async () => {
    await renderApp('/cards');
    fireEvent.click(screen.getByRole('button', { name: /বানাও/ }));
    const card = await screen.findByRole('button', { name: 'কার্ড উল্টে বাংলা অর্থ দেখুন' });
    fireEvent.click(card);
    expect(screen.getByRole('button', { name: 'উত্তর দেখা যাচ্ছে। আবার জাপানি দেখতে চাপুন।' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: /পারি/ }));
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY));
      expect(Object.values(saved.known)).toContain(true);
    });
    expect(screen.getByText(/কার্ড 2 \//)).toBeInTheDocument();
  });

  it('updates theme metadata with the selected theme', async () => {
    await renderApp('/');
    fireEvent.click(screen.getByTitle('ライト / ダーク'));
    expect(document.documentElement).toHaveClass('dark');
    expect(document.querySelector('meta[name="theme-color"]').getAttribute('content')).toBe('#11161c');
    fireEvent.click(screen.getByTitle('ライト / ダーク'));
    expect(document.querySelector('meta[name="theme-color"]').getAttribute('content')).toBe('#f5f6f8');
  });

  it('keeps favorite filtering working in the combined vocabulary', async () => {
    await renderApp('/vocabulary');
    fireEvent.click(screen.getAllByRole('button', { name: 'প্রিয়তে যোগ করো' })[0]);
    fireEvent.click(screen.getByRole('button', { name: 'প্রিয়', exact: true }));
    await waitFor(() => {
      expect(screen.getAllByRole('button', { name: 'প্রিয় থেকে সরাও' }).length).toBeGreaterThan(0);
    });
    expect(screen.queryByText('কিছু পাওয়া যায়নি ・ みつかりません')).not.toBeInTheDocument();
  });

  it('opens all categories from the left menu and keeps Kana in the primary list', async () => {
    await renderApp('/');
    expect(screen.queryByRole('navigation', { name: 'মোবাইল মেনু' })).not.toBeInTheDocument();

    const trigger = screen.getByRole('button', { name: 'ক্যাটাগরি মেনু খুলুন' });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'ক্যাটাগরি' });
    expect(dialog).toContainElement(document.activeElement);

    const kana = within(dialog).getByRole('link', { name: /কানা/ });
    expect(kana).toHaveAttribute('href', '/kana');
    expect(within(dialog).getByRole('link', { name: /টেক্সটবুক/ })).toBeInTheDocument();
    expect(within(dialog).getByRole('link', { name: /কাঞ্জি/ })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'ক্যাটাগরি' })).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });

  it('navigates to Kana from the left category menu', async () => {
    await renderApp('/');
    fireEvent.click(screen.getByRole('button', { name: 'ক্যাটাগরি মেনু খুলুন' }));
    const dialog = await screen.findByRole('dialog', { name: 'ক্যাটাগরি' });
    fireEvent.click(within(dialog).getByRole('link', { name: /কানা/ }));
    expect(await screen.findByText('হিরাগানা / কাতাকানা ・ かきかた')).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: 'ক্যাটাগরি' })).not.toBeInTheDocument();
  });

  it('keeps homophone favorites distinct while reading legacy marks', () => {
    const bridge = ['橋', 'hashi', 'bridge', 'সেতু'];
    const chopsticks = ['はし', 'hashi', 'chopsticks', 'চপস্টিক'];
    expect(wordKey('N5', bridge)).not.toBe(wordKey('N5', chopsticks));

    const bridgeKey = wordKey('N5', bridge);
    const legacyKey = legacyWordKey('N5', bridge);
    expect(hasWordMark({ [bridgeKey]: true }, 'N5', bridge)).toBe(true);
    expect(hasWordMark({ [bridgeKey]: true }, 'N5', chopsticks)).toBe(false);
    // Marks written by older versions remain visible.
    expect(hasWordMark({ [legacyKey]: true }, 'N5', bridge)).toBe(true);
    expect(hasWordMark({ [legacyKey]: true }, 'N5', chopsticks)).toBe(true);
  });

  it('has a non-fabricated example source for every N5 and N4 kanji', () => {
    for (const [level, lessons] of [['N5', N5], ['N4', N4]]) {
      KANJI[level].forEach((item) => {
        const inLessons = lessons.some((lesson) => lesson.v.some((word) => word[0].includes(item.k)));
        if (!inLessons) expect(KANJI_EXAMPLES[item.k]?.length, `${level} ${item.k}`).toBeGreaterThan(0);
      });
    }
  });

  it('labels standalone kanji examples as examples, not lesson 1', async () => {
    await renderApp('/kanji/N5');
    fireEvent.click(screen.getByRole('button', { name: 'কাঞ্জি 二 ・ দুই' }));
    const dialog = await screen.findByRole('dialog');
    const example = dialog.querySelector('.kanji-example');
    expect(example).toBeTruthy();
    expect(within(example).getByText('れい ・ উদাহরণ')).toBeInTheDocument();
    expect(within(example).queryByText('だい1か')).not.toBeInTheDocument();
  });

  it('keeps focus contained in the kanji dialog with a keyboard trap', async () => {
    await renderApp('/kanji/N5');
    const trigger = screen.getByRole('button', { name: 'কাঞ্জি 三 ・ তিন' });
    fireEvent.click(trigger);
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toContainElement(document.activeElement);

    for (let i = 0; i < 30; i += 1) {
      fireEvent.keyDown(window, { key: 'Tab' });
      // jsdom does not move focus on Tab, so emulate the browser's next target.
      const focusable = [...dialog.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      const current = focusable.indexOf(document.activeElement);
      focusable[(current + 1 + focusable.length) % focusable.length].focus();
      expect(dialog).toContainElement(document.activeElement);
    }

    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(trigger).toHaveFocus();
  });
});
