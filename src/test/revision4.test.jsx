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

describe('premium minimal Home and developer footer', () => {
  it('shows a distinctive hero with only the N5/N4 study choices', async () => {
    await renderApp('/');
    const main = screen.getByRole('main');
    expect(within(main).getByText('জাপানি শেখার')).toBeInTheDocument();
    expect(within(main).getByText('নতুন অভিজ্ঞতা।')).toBeInTheDocument();
    expect(within(main).getByRole('button', { name: 'N5 শব্দ দিয়ে শুরু করো' })).toBeInTheDocument();
    expect(within(main).getByRole('button', { name: 'N4 শব্দ দিয়ে শুরু করো' })).toBeInTheDocument();
    expect(within(main).queryByRole('button', { name: /কথোপকথন/ })).not.toBeInTheDocument();
  });

  it('credits Md.Foisal Iqbal with the requested Facebook link', async () => {
    await renderApp('/');
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByText('Developed by Md.Foisal Iqbal')).toBeInTheDocument();
    const link = within(footer).getByRole('link', { name: /^Developed by Md\.Foisal Iqbal/ });
    expect(link).toHaveAttribute('href', 'https://www.facebook.com/foysal.iqbal.359');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', expect.stringContaining('noreferrer'));
  });
});