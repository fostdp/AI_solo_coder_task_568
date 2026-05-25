import { vi } from 'vitest';

Object.defineProperty(document, 'hidden', {
  value: false,
  writable: true,
});

Object.defineProperty(window, 'setInterval', {
  value: vi.fn((callback) => {
    callback();
    return 1;
  }),
  writable: true,
});

Object.defineProperty(window, 'clearInterval', {
  value: vi.fn(),
  writable: true,
});

let visibilityChangeCallback: (() => void) | null = null;

document.addEventListener = vi.fn((event: string, callback: () => void) => {
  if (event === 'visibilitychange') {
    visibilityChangeCallback = callback;
  }
});

globalThis.simulateVisibilityChange = (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', { value: hidden, writable: true });
  visibilityChangeCallback?.();
};
