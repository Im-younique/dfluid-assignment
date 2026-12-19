import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Vitest globals를 끈 설정이라 Testing Library가 자동 정리를 못 한다 — 테스트마다 렌더한 화면을 직접 지운다.
afterEach(() => {
  cleanup();
});
