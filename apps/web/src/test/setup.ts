import '@testing-library/jest-dom';
import { cleanup, configure } from '@testing-library/react';
import { restoreGlobals } from './globals';

// The default 1 s is too short for debounced search plus MUI renders on a busy machine.
configure({ asyncUtilTimeout: 5000 });

afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  restoreGlobals();
  jest.restoreAllMocks();
  jest.useRealTimers();
});
