import { defineConfig } from 'vitest/config'

// Unit and component tests (*.test.ts, *.test.tsx). The accessibility run over the built Storybook is Playwright's
// (tests/a11y.spec.ts, `pnpm test:a11y`).
export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tests/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    setupFiles: ['tests/setup.ts'],
    coverage: { provider: 'v8', include: ['src/components/**', 'src/hooks/**', 'src/lib/**'], reporter: ['text-summary', 'html'] },
  },
})
