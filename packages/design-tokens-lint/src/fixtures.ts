import { ERROR_CODES, StrictThemeSchema } from '@nl-design-system-community/design-tokens-schema';
import startTokens from '@nl-design-system-unstable/start-design-tokens/dist/tokens.json';

/**
 * @description Start theme without the upstream tokens whose value DTCG can't express (e.g. `80vh`),
 * so tests have a real-world theme that lints without issues
 */
const createValidStartTokens = (): typeof startTokens => {
  const tokens = structuredClone(startTokens);
  const issues = StrictThemeSchema.safeParse(tokens).error?.issues ?? [];
  for (const issue of issues) {
    if ('ERROR_CODE' in issue && issue.ERROR_CODE === ERROR_CODES.INVALID_TOKEN_VALUE) {
      const tokenPath = issue.path.slice(0, issue.path.indexOf('$value')).map(String);
      const parent = tokenPath
        .slice(0, -1)
        .reduce<Record<string, unknown>>((group, key) => group[key] as Record<string, unknown>, tokens);
      delete parent[tokenPath.at(-1)!];
    }
  }
  return tokens;
};

export const validStartTokens = createValidStartTokens();
