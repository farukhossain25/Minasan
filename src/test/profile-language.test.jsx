import { act } from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { ProgressProvider } from '../context/ProgressContext';
import { SpeechProvider } from '../context/SpeechContext';
import { PROFILE_STORAGE_KEY } from '../context/ProfileContext';
import { LANGUAGE_STORAGE_KEY } from '../i18n/LanguageContext';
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
  vi.unstubAllGlobals();
});

describe('profile, destination and four-language controls', () => {
  it('switches the interface from the header language selector', async () => {
    await renderApp('/');
    const selector = screen.getByLabelText('ভাষা');
    fireEvent.change(selector, { target: { value: 'en' } });
    await waitFor(() => expect(screen.getByText('Learn Japanese')).toBeInTheDocument());
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'ja' } });
    await waitFor(() => expect(screen.getByText('日本語学習')).toBeInTheDocument());
    fireEvent.change(screen.getByLabelText('言語'), { target: { value: 'zh' } });
    await waitFor(() => expect(screen.getByText('学习日语')).toBeInTheDocument());
    expect(document.documentElement.lang).toBe('zh-CN');
    fireEvent.change(screen.getByLabelText('语言'), { target: { value: 'bn' } });
    await waitFor(() => expect(screen.getByText('জাপানি শেখার')).toBeInTheDocument());
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('bn');
    expect(document.documentElement.lang).toBe('bn');
  });

  it('saves the profile name and exposes the profile from the header', async () => {
    await renderApp('/profile');
    expect(await screen.findByRole('heading', { name: 'তোমার শেখার প্রোফাইল' })).toBeInTheDocument();
    const name = screen.getByLabelText('তোমার নাম');
    fireEvent.change(name, { target: { value: 'সাকুরা' } });
    fireEvent.click(screen.getByRole('button', { name: 'নাম ও প্রোফাইল সংরক্ষণ' }));
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY));
      expect(stored.displayName).toBe('সাকুরা');
    });
    expect(screen.getByRole('button', { name: 'আমার প্রোফাইল' })).toBeInTheDocument();
  });

  it('changes the destination and shows the newly selected destination video gate', async () => {
    await renderApp('/profile#destination');
    const section = await screen.findByRole('heading', { name: 'গন্তব্য বদলাও' });
    const destinationCard = section.closest('.neu');
    const choices = within(destinationCard).getAllByRole('button', { pressed: false });
    expect(choices.length).toBeGreaterThan(0);
    fireEvent.click(choices[0]);
    fireEvent.click(within(destinationCard).getByRole('button', { name: 'গন্তব্য বদলাও' }));
    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem('minasan_onboarding_v1'));
      expect(stored.prefectureId).toBe('kyoto');
      expect(stored.completedAt).toBeNull();
    });
    expect(await screen.findByText(/কিয়োটো-এ স্বাগতম/)).toBeInTheDocument();
  });


  it('keeps the learner-entered profile name literal in every language', async () => {
    await renderApp('/profile');
    fireEvent.change(screen.getByLabelText('তোমার নাম'), { target: { value: 'দিন' } });
    fireEvent.click(screen.getByRole('button', { name: 'নাম ও প্রোফাইল সংরক্ষণ' }));
    await waitFor(() => expect(JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY)).displayName).toBe('দিন'));
    fireEvent.change(screen.getByLabelText('ভাষা'), { target: { value: 'en' } });
    await waitFor(() => expect(screen.getByRole('button', { name: 'My profile' })).toBeInTheDocument());
    expect(screen.getAllByText('দিন').length).toBeGreaterThan(0);
    expect(screen.queryByText('days')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'My profile' })).toHaveTextContent('দিন');
  });

  it('translates accessible labels again after a control changes state', async () => {
    await renderApp('/');
    fireEvent.change(screen.getByLabelText('ভাষা'), { target: { value: 'en' } });
    const autoRead = await screen.findByLabelText('Auto-read off');
    fireEvent.click(autoRead);
    expect(await screen.findByLabelText('Auto-read on')).toBeInTheDocument();
  });

  it('resizes and saves an uploaded profile photo and shows it in the header', async () => {
    const originalCreate = URL.createObjectURL;
    const originalRevoke = URL.revokeObjectURL;
    const originalToBlob = HTMLCanvasElement.prototype.toBlob;
    URL.createObjectURL = vi.fn(() => 'blob:avatar');
    URL.revokeObjectURL = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      fillStyle: '',
      fillRect: vi.fn(),
      drawImage: vi.fn(),
    });
    HTMLCanvasElement.prototype.toBlob = function toBlob(callback) {
      callback(new Blob(['avatar'], { type: 'image/jpeg' }));
    };
    class MockImage {
      constructor() {
        this.naturalWidth = 800;
        this.naturalHeight = 600;
      }
      set src(_value) { this.onload?.(); }
    }
    vi.stubGlobal('Image', MockImage);

    try {
      await renderApp('/profile');
      const file = new File(['avatar'], 'avatar.png', { type: 'image/png' });
      fireEvent.change(screen.getByLabelText('ছবি আপলোড'), { target: { files: [file] } });
      await waitFor(() => {
        const stored = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY));
        expect(stored.avatarUrl).toMatch(/^data:image\/jpeg;base64,/);
      });
      await waitFor(() => {
        expect(document.querySelector('header img')?.getAttribute('src')).toMatch(/^data:image\/jpeg;base64,/);
      });
    } finally {
      if (originalCreate) URL.createObjectURL = originalCreate;
      else delete URL.createObjectURL;
      if (originalRevoke) URL.revokeObjectURL = originalRevoke;
      else delete URL.revokeObjectURL;
      if (originalToBlob) HTMLCanvasElement.prototype.toBlob = originalToBlob;
      else delete HTMLCanvasElement.prototype.toBlob;
    }
  });

  it('offers language switching before destination onboarding begins', async () => {
    resetOnboardingForTests();
    await renderApp('/');
    fireEvent.change(screen.getByLabelText('ভাষা'), { target: { value: 'en' } });
    expect(await screen.findByRole('heading', { name: 'Choose your destination in Japan' })).toBeInTheDocument();
  });
});
