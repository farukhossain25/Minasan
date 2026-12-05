import { act } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { completeOnboardingForTests } from './helpers';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5 } from '../data/lessons';

async function renderApp(route = '/lesson/N5/1') {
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
  window.__audioInstances = [];
});

describe('audio playback', () => {
  it('starts word audio synchronously inside the tap', async () => {
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    expect(window.speechSynthesis.speak.mock.calls[0][0].text).toBe(N5[0].v[0][0]);
  });

  it('starts conversation audio without a delayed timer', async () => {
    await renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: 'এই かいわ শোনো' }));
    expect(window.speechSynthesis.speak).toHaveBeenCalled();
    expect(window.speechSynthesis.speak.mock.calls[0][0].text).toBe('だい1か はじめまして');
  });

  it('uses the network voice fallback when no matching installed voice exists', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([{ lang: 'en-US', name: 'English' }]);
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.__audioInstances.some((audio) => String(audio.src).includes('translate'))).toBe(true);
  });

  it('does not let the first-tap audio unlock interrupt real narration', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([{ lang: 'en-US', name: 'English' }]);
    await renderApp('/lesson/N5/1');

    // The first touch unlocks mobile audio; the click then starts network TTS
    // on the same element while the silent unlock promise is still resolving.
    fireEvent.pointerDown(document);
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    await act(async () => { await Promise.resolve(); await Promise.resolve(); });

    const narration = window.__audioInstances.find((audio) => String(audio.src).includes('translate'));
    expect(narration).toBeTruthy();
    expect(narration.paused).toBe(false);
    expect(narration.muted).toBe(false);
    expect(String(narration.src)).toContain('translate');
  });
});

describe('voice selection', () => {
  it('prefers a female Japanese voice when a male voice is listed first', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([
      { lang: 'ja-JP', name: 'Microsoft Ichiro' },
      { lang: 'ja-JP', name: 'Microsoft Nanami' },
      { lang: 'bn-BD', name: 'Google বাংলা' },
    ]);
    await renderApp('/lesson/N5/1');
    fireEvent.click(await screen.findByText(N5[0].v[0][0]));
    await waitFor(() => expect(window.speechSynthesis.speak).toHaveBeenCalled());
    const utterance = window.speechSynthesis.speak.mock.calls[0][0];
    expect(utterance.voice?.name).toBe('Microsoft Nanami');
  });

  it('uses a male installed voice when it is the only available voice', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([
      { lang: 'ja-JP', name: 'Microsoft Ichiro' },
    ]);
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.speechSynthesis.speak).toHaveBeenCalled();
    expect(window.speechSynthesis.speak.mock.calls[0][0].voice?.name).toBe('Microsoft Ichiro');
  });

  it('uses an unfamiliar installed voice instead of leaving the learner in silence', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([
      { lang: 'ja-JP', name: 'Microsoft Custom Voice' },
    ]);
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.speechSynthesis.speak).toHaveBeenCalled();
    expect(window.speechSynthesis.speak.mock.calls[0][0].voice?.name).toBe('Microsoft Custom Voice');
  });

  it('uses the browser default voice when network TTS fails', async () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([
      { lang: 'en-US', name: 'English' },
    ]);
    await renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    const audio = window.__audioInstances.find((item) => String(item.src).includes('translate'));
    expect(audio).toBeTruthy();
    await act(async () => {
      for (let index = 0; index < 3; index += 1) audio.onerror?.();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(window.speechSynthesis.speak).toHaveBeenCalled();
    expect(window.speechSynthesis.speak.mock.calls[0][0].voice).toBeUndefined();
  });
});
