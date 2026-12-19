import { defineConfig, devices } from '@playwright/test'

// E2E: 실제 브라우저에서 사용자 흐름 확인 (단위 테스트는 Vitest, src/**/*.test.ts)
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5173',
    viewport: { width: 1680, height: 1000 }, // 시안 기준 폭
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1680, height: 1000 } },
    },
  ],
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
  },
})
