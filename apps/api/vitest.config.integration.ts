import { config } from 'dotenv';
import { defineConfig } from 'vitest/config';

const result = config({
  path: '.env.test',
  override: true
});

if (result.error) {
  throw result.error;
}

const databaseUrl = process.env['DATABASE_URL'];

if (!databaseUrl || new URL(databaseUrl).pathname !== '/personal_assistant_test') {
  throw new Error('Invalid integration test database URL');
}

export default defineConfig({
  resolve: {
    tsconfigPaths: true
  },
  test: {
    globals: true,
    include: ['test/integration/**/*.int.test.ts'],
    fileParallelism: false
  }
});