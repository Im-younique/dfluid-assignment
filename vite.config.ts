/// <reference types="vitest/config" />
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // 화면 코드(src)는 브라우저 흉내(jsdom), 서버리스 함수(api)와 공용 코드(shared)는 Node 환경에서 테스트
    projects: [
      {
        extends: true,
        test: {
          name: 'web',
          environment: 'jsdom',
          setupFiles: ['./src/test/polyfills.ts', './src/test/setup.ts'],
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        extends: true,
        test: { name: 'api', environment: 'node', include: ['api/**/*.test.ts'] },
      },
      {
        extends: true,
        test: { name: 'shared', environment: 'node', include: ['shared/**/*.test.ts'] },
      },
    ],
  },
});
