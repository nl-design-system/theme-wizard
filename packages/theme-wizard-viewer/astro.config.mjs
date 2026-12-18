import { defineConfig } from 'astro/config';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const srcDir = resolve(dirname(fileURLToPath(import.meta.url)), 'src');

// https://astro.build/config
export default defineConfig({
  devToolbar: {
    enabled: false,
  },
  // The CLI copies this prebuilt site next to the user's theme files
  outDir: './dist/site',
  trailingSlash: 'never',
  vite: {
    resolve: {
      alias: {
        '@': srcDir,
      },
    },
  },
});
