import * as z from 'zod';
import { LINT_RULES, isLintRuleIgnored } from './lint-rules';
import { BaseDesignTokenSchema, type TokenPath } from './tokens/base-token';
import { TOKEN_TYPE_SCHEMAS } from './tokens/token-schemas';
import { SKIP, walkTokens } from './walker';

/**
 * Check every token's `$value` against the schema that belongs to its `$type`
 * @param root Theme (or any token tree) to check
 * @param onIssue Called for every issue, with `path` relative to `root`, plus the path of the offending token
 */
export const validateTokenValues = (
  root: unknown,
  onIssue: (issue: z.core.$ZodIssue, tokenPath: TokenPath) => void,
): void => {
  walkTokens(root, (token, path) => {
    if (isLintRuleIgnored(token, LINT_RULES.VALID_TOKEN_VALUE)) {
      return SKIP;
    }
    const schema = TOKEN_TYPE_SCHEMAS[token.$type] ?? BaseDesignTokenSchema;
    const result = schema.safeParse(token);
    if (!result.success) {
      for (const issue of result.error.issues) {
        onIssue({ ...issue, path: [...path, ...issue.path] }, path);
      }
    }
    // Don't recurse into $extensions, those contain token-like copies of other tokens
    return SKIP;
  });
};
