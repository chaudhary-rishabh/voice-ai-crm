import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
    env: { NODE_ENV: 'test', DATABASE_URL: 'postgresql://unused:unused@localhost:5432/unused', JWT_ACCESS_SECRET: 'test-secret-test-secret-123' },
  },
});
