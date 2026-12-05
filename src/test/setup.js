import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';
import { configure } from '@testing-library/react';

configure({ asyncUtilTimeout: 10000 });

window.scrollTo = vi.fn();
window.HTMLElement.prototype.scrollIntoView = vi.fn();

window.__audioInstances = [];
class AudioMock {
  constructor() { this.paused = true; this.playbackRate = 1; this.preload = 'auto'; this.muted = false; this.volume = 1; window.__audioInstances.push(this); }
  play() { this.paused = false; return Promise.resolve(); }
  pause() { this.paused = true; }
  getAttribute(name) { return this[name] ?? null; }
  removeAttribute(name) { delete this[name]; }
  load() {}
}
global.Audio = AudioMock;

const synth = {
  paused: false,
  speak: vi.fn((u) => { setTimeout(() => { u.onstart?.(); u.onend?.(); }, 1); }),
  cancel: vi.fn(),
  pause: vi.fn(),
  resume: vi.fn(),
  getVoices: vi.fn(() => [{ lang: 'ja-JP', name: 'Microsoft Nanami' }, { lang: 'bn-BD', name: 'Google বাংলা' }]),
};
Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
global.SpeechSynthesisUtterance = class {
  constructor(text) { this.text = text; }
};

// jsdom has no canvas implementation; drawing UI only needs a no-op 2D context.
window.HTMLCanvasElement.prototype.getContext = vi.fn(() => ({
  clearRect: vi.fn(),
  beginPath: vi.fn(),
  moveTo: vi.fn(),
  lineTo: vi.fn(),
  stroke: vi.fn(),
}));
