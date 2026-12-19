import { defineConfig, devices } from '@playwright/test';

// E2E: 실제 브라우저에서 사용자 흐름 확인 (단위 테스트는 Vitest, src/**/*.test.ts)
// 포트는 E2E_PORT로 바꿀 수 있다 — 브랜치별 작업 트리를 동시에 돌릴 때 서로의 개발 서버를 재사용하지 않게.
const port = process.env.E2E_PORT ?? '5173';
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    viewport: { width: 1680, height: 1000 }, // 시안 기준 폭
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1680, height: 1000 } },
    },
  ],
  webServer: {
    command: `npm run dev -- --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: true,
  },
});
