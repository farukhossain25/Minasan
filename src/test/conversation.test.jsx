import { act } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5, N4 } from '../data/lessons';
import { conversationItems } from '../lib/conversation';
import { kanaOf } from '../lib/japanese';

async function renderApp(route = '/conversation/N5') {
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

describe('Minna no Nihongo conversational-practice book', () => {
  it('opens all 25 conversations with Japanese, Romaji and Bangla', async () => {
    await renderApp('/conversation/N5');
    expect(screen.getByText('কথোপকথনের বই ・ かいわ')).toBeInTheDocument();
    expect(screen.getByText('Minna no Nihongo-র しょきゅうⅠ ・ ২৫টি かいわ ・ かな + Romaji + বাংলা')).toBeInTheDocument();
    expect(screen.getAllByText('だい1か').length).toBeGreaterThan(0);
    expect(screen.getAllByText(kanaOf(N5[0].d[0][0], N5[0].d[0][1])).length).toBeGreaterThan(0);
    expect(screen.getAllByText(N5[0].d[0][1]).length).toBeGreaterThan(0);
    expect(screen.getAllByText(N5[0].d[0][2]).length).toBeGreaterThan(0);
    expect(screen.getByText('লেসন বাছো ・ かをえらぼう')).toBeInTheDocument();
  });

  it('switches to N4 conversation lessons', async () => {
    await renderApp('/conversation/N4');
    expect(screen.getByText('Minna no Nihongo-র しょきゅうⅡ ・ ২৫টি かいわ ・ かな + Romaji + বাংলা')).toBeInTheDocument();
    expect(screen.getAllByText(kanaOf(N4[0].d[0][0], N4[0].d[0][1])).length).toBeGreaterThan(0);
    expect(screen.getAllByText('だい25か').length).toBeGreaterThan(0);
  });

  it('plays Japanese then Bangla meaning for the current conversation', async () => {
    await renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: 'এই かいわ শোনো' }));
    await waitFor(() => {
      expect(speechTexts()).toContain(N5[0].d[0][0]);
      expect(speechTexts()).toContain(N5[0].d[0][2]);
      expect(speechTexts().some((text) => text.startsWith('মানে '))).toBe(false);
    });
    const texts = speechTexts();
    expect(texts.indexOf(N5[0].d[0][0])).toBeLessThan(texts.indexOf(N5[0].d[0][2]));
  });

  it('can remove Bangla meanings from the auto-read audio', async () => {
    await renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: /অডিওতে বাংলা অর্থ/ }));
    fireEvent.click(screen.getByRole('button', { name: 'এই かいわ শোনো' }));
    await waitFor(() => expect(speechTexts()).toContain(N5[0].d[0][0]));
    expect(speechTexts()).not.toContain(N5[0].d[0][2]);
  });

  it('turns on auto-read and remembers the setting in the legacy progress key', async () => {
    await renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: /Auto-read বন্ধ আছে/ }));
    expect(screen.getByRole('button', { name: /Auto-read চালু আছে/ })).toBeInTheDocument();
    await waitFor(() => {
      const saved = JSON.parse(localStorage.getItem('minasan_progress_v1'));
      expect(saved.autoRead).toBe(true);
    });
    await waitFor(() => expect(speechTexts()).toContain(N5[0].d[0][0]));
  });

  it('auto-reads a conversation when opened with auto-read already enabled', async () => {
    localStorage.setItem('minasan_progress_v1', JSON.stringify({ autoRead: true, level: 'N5' }));
    await renderApp('/conversation/N4');
    await waitFor(() => expect(speechTexts()).toContain(N4[0].d[0][0]), { timeout: 3000 });
  });

  it('starts continuous listening for the whole book', async () => {
    await renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: /পুরো N5 বই/ }));
    expect(screen.getByText('পুরো বই চলছে ・ れんぞくさいせいちゅう')).toBeInTheDocument();
  });

  it('links the textbook conversation section to the listening book', async () => {
    await renderApp('/textbook/N5/1');
    fireEvent.click(screen.getByRole('button', { name: /かいのれんしゅうちょう/ }));
    expect(await screen.findByText('কথোপকথনের বই ・ かいわ')).toBeInTheDocument();
  });

  it('builds the correct 25-lesson auto-read queue', async () => {
    const oneLesson = conversationItems({ data: { N5, N4 }, level: 'N5', lessonNo: 1 });
    expect(oneLesson).toHaveLength(9);
    expect(oneLesson[0]).toMatchObject({ lang: 'ja', lesson: 1, line: -1 });
    expect(oneLesson[1]).toMatchObject({ t: N5[0].d[0][0], lang: 'ja', lesson: 1, line: 0 });
    expect(oneLesson[2]).toMatchObject({ t: N5[0].d[0][2], lang: 'bn', lesson: 1, line: 0 });

    const noBangla = conversationItems({ data: { N5, N4 }, level: 'N5', lessonNo: 1, withBangla: false });
    expect(noBangla).toHaveLength(5);
    expect(noBangla.every((item) => item.lang === 'ja')).toBe(true);

    const wholeBook = conversationItems({ data: { N5, N4 }, level: 'N4', all: true });
    expect(wholeBook).toHaveLength(25 * 9);
    expect(wholeBook.at(-2)).toMatchObject({ t: N4[24].d[3][0], lesson: 25, line: 3 });
    expect(wholeBook.at(-1)).toMatchObject({ t: N4[24].d[3][2], lang: 'bn', lesson: 25, line: 3 });
  });
});
