import { cp, mkdir } from 'node:fs/promises';

// Copy each token file to a short path, used as theme URL and picker label
const THEMES = {
  ma: '@nl-design-system-community/ma-design-tokens/dist/tokens.json',
  'rijkshuisstijl-lintblauw': '@rijkshuisstijl-community/design-tokens/dist/lintblauw/tokens.json',
  'sittard-geleen': '@nl-design-system-community/sittard-geleen-design-tokens/dist/tokens.json',
  start: '@nl-design-system-unstable/start-design-tokens/dist/tokens.json',
  voorbeeld: '@nl-design-system-unstable/voorbeeld-design-tokens/dist/tokens.json',
};

await mkdir('themes', { recursive: true });
for (const [name, file] of Object.entries(THEMES)) {
  await cp(`node_modules/${file}`, `themes/${name}.json`);
}
