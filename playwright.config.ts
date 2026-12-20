import { defineConfig, devices } from '@playwright/test';

// E2E: 실제 브라우저에서 사용자 흐름 확인 (단위 테스트는 Vitest, src/**/*.test.ts)
// 개발용(5173)과 다른 전용 포트에 매번 새 서버를 띄운다 — 떠 있는 서버를 재사용하면 다른 작업 트리나
// 예전 코드를 검사할 수 있다. 동시에 여러 작업 트리에서 돌릴 때는 E2E_PORT로 포트를 나눈다.
const port = process.env.E2E_PORT ?? '5199';
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL,
    viewport: { width: 1680, height: 1000 }, // 시안 기준 폭
    trace: 'retain-on-failure', // 가끔 실패할 때 원인을 볼 수 있게(npx playwright show-trace)
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1680, height: 1000 } },
    },
  ],
  webServer: {
    // --bypass-lock: Vite 8은 같은 프로젝트의 개발 서버가 이미 있으면 새 서버를 거부한다(개발 중에도 E2E가 돌게).
    command: `npm run dev -- --port ${port} --strictPort --bypass-lock`,
    url: baseURL,
    reuseExistingServer: false,
  },
});
