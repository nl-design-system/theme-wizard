import * as z from 'zod';
import { TokenReferenceSchema } from './token-reference';

/**
 * NOT SPEC-COMPLIANT: Tokens Studio's object shape for `$deprecated`.
 *
 * The DTCG spec only allows a boolean or a string for `$deprecated`. Tokens Studio writes an
 * object instead. We accept it so Tokens Studio users aren't blocked by our linting, and pass it
 * through unchanged: we intentionally do NOT transform it into a spec-compliant value.
 *
 * @example
 * {
 *   "severity": "warning",
 *   "message": "Basis-tokens voor font-family zijn uitgebreid.",
 *   "replacementToken": "{basis.text.font-family.primary}",
 *   "removeAfter": "31-01-2027"
 * }
 *
 * @see https://www.designtokens.org/tr/drafts/format/#deprecated for the spec-compliant shape
 */
export const TokensStudioDeprecatedSchema = z.looseObject({
  message: z.string().optional(),
  /** Date in DD-MM-YYYY format */
  removeAfter: z
    .string()
    .regex(/^\d{2}-\d{2}-\d{4}$/, 'removeAfter must be a date in DD-MM-YYYY format')
    .refine((value) => {
      const [day, month, year] = value.split('-').map(Number);
      const date = new Date(Date.UTC(year, month - 1, day));
      return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
    }, 'removeAfter must be an existing calendar date')
    .optional(),
  // Validate only; keep the original string so the value passes through untouched
  replacementToken: z
    .string()
    .refine((value) => TokenReferenceSchema.safeParse(value).success, 'replacementToken must be a token reference')
    .optional(),
  severity: z.enum(['warning', 'error']).optional(),
});
export type TokensStudioDeprecated = z.infer<typeof TokensStudioDeprecatedSchema>;
