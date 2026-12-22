import * as z from 'zod';

// 5.1 Name and value

export const BaseDesignTokenIdentifierSchema = z.custom<string>((value) => {
  // 5.1 A token's name MUST be a valid JSON string as defined in [RFC8259].
  if (typeof value !== 'string') {
    return false;
  }
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return false;
  }

  // 5.1.1 Character restrictions
  // The following characters MUST NOT be used anywhere in a token or group name:
  // { (left curly bracket)
  // } (right curly bracket)
  // . (period)
  for (const forbiddenCharacter of ['{', '}', '.']) {
    if (trimmed.includes(forbiddenCharacter)) {
      return false;
    }
  }

  // 5.1.1 names MUST NOT begin with the $ character.
  if (trimmed.startsWith('$')) {
    return false;
  }

  return true;
}, 'Design Token identifiers must be at least 1 character long and must not contain {, } or . and must not start with $');

/** @see https://www.designtokens.org/tr/drafts/format/#name-and-value */
export type BaseDesignTokenIdentifier = z.infer<typeof BaseDesignTokenIdentifierSchema>;
export type TokenPath = BaseDesignTokenIdentifier[];
