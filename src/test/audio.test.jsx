import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { N5 } from '../data/lessons';

function renderApp(route = '/lesson/N5/1') {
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
  window.__audioInstances = [];
});

describe('audio playback', () => {
  it('starts word audio synchronously inside the tap', () => {
    renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(1);
    expect(window.speechSynthesis.speak.mock.calls[0][0].text).toBe(N5[0].v[0][0]);
  });

  it('starts conversation audio without a delayed timer', () => {
    renderApp('/conversation/N5');
    fireEvent.click(screen.getByRole('button', { name: 'এই かいわ শোনো' }));
    expect(window.speechSynthesis.speak).toHaveBeenCalled();
    expect(window.speechSynthesis.speak.mock.calls[0][0].text).toBe('だい1か はじめまして');
  });

  it('uses the network voice fallback when no matching installed voice exists', () => {
    vi.spyOn(window.speechSynthesis, 'getVoices').mockReturnValue([{ lang: 'en-US', name: 'English' }]);
    renderApp('/lesson/N5/1');
    fireEvent.click(screen.getAllByRole('button', { name: 'শোনো' })[0]);
    expect(window.__audioInstances.some((audio) => String(audio.src).includes('translate'))).toBe(true);
  });
});
