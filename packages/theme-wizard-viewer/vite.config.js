import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// Builds the CLI only; the site itself is built by Astro into dist/site
export default defineConfig({
  build: {
    emptyOutDir: false,
    lib: {
      entry: resolve('./src/cli.ts'),
      formats: ['es'],
    },
    minify: false,
    rollupOptions: {
      external: (id) => id.startsWith('node:'),
      output: {
        banner: '#!/usr/bin/env node',
        entryFileNames: '[name].js',
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
