import react from '@vitejs/plugin-react';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

const ROOT_DIR = import.meta.dirname;

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(ROOT_DIR, 'src'),
      '@config': path.resolve(ROOT_DIR, 'src/config'),
      '@data': path.resolve(ROOT_DIR, 'src/data'),
      '@utils': path.resolve(ROOT_DIR, 'src/utils'),
      '@assets': path.resolve(ROOT_DIR, 'src/assets'),
      '@styles': path.resolve(ROOT_DIR, 'src/styles'),
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/__tests__/setup.ts'],
    include: ['src/__tests__/**/*.test.{ts,tsx}'],
    reporters: ['default'],
  },
});
