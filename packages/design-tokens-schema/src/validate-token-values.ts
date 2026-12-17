import { is_dimension, is_number, parse_value } from '@projectwallace/css-parser';
import { LINT_RULES, isLintRuleIgnored } from './lint-rules';
import { BaseDesignTokenSchema, type BaseDesignToken, type TokenPath } from './tokens/base-token';
import { ALLOWED_UNITS as ALLOWED_DIMENSION_UNITS } from './tokens/dimension-token';
import { ALLOWED_UNITS as ALLOWED_DURATION_UNITS } from './tokens/duration-token';
import { isValueObject } from './tokens/token-reference';
import { TOKEN_TYPE_SCHEMAS } from './tokens/token-schemas';
import {
  ERROR_CODES,
  INVALID_VALUE_REASONS,
  type InvalidTokenValueIssue,
  type InvalidValueReason,
} from './validation-issue';
import { SKIP, walkTokens } from './walker';

/** Units DTCG allows for unit-based $types */
const ALLOWED_UNITS: Record<string, string[]> = {
  dimension: ALLOWED_DIMENSION_UNITS,
  duration: ALLOWED_DURATION_UNITS,
};

/**
 * @returns the unit used in a value (`''` for a plain number), or undefined when the value has no number at all
 */
const getUnit = (value: unknown): { number?: number; unit: string } | undefined => {
  if (typeof value === 'number') {
    return { number: value, unit: '' };
  }
  if (isValueObject(value) && 'value' in value) {
    const number = typeof value['value'] === 'number' ? value['value'] : undefined;
    return { number, unit: typeof value['unit'] === 'string' ? value['unit'] : '' };
  }
  if (typeof value !== 'string') {
    return undefined;
  }
  const ast = parse_value(value);
  const node = ast.first_child;
  if (ast.child_count !== 1 || !node) {
    return undefined;
  }
  if (is_number(node)) {
    return { number: Number(node.value), unit: '' };
  }
  if (is_dimension(node)) {
    return { unit: node.unit };
  }
  return undefined;
};

type Diagnosis = Pick<InvalidTokenValueIssue, 'allowedUnits' | 'reason' | 'suggestion' | 'unit'>;

/**
 * @description Work out what is wrong with a token's $value, so users get a specific message
 */
const diagnose = (token: BaseDesignToken): Diagnosis => {
  const allowedUnits = ALLOWED_UNITS[token.$type];
  const parsed = allowedUnits ? getUnit(token.$value) : undefined;
  if (!allowedUnits || !parsed) {
    return { reason: INVALID_VALUE_REASONS.INVALID };
  }
  if (parsed.unit === '') {
    const suggestion = parsed.number === undefined ? undefined : `${parsed.number}${allowedUnits[0]}`;
    return { allowedUnits, reason: INVALID_VALUE_REASONS.MISSING_UNIT, suggestion };
  }
  if (!allowedUnits.includes(parsed.unit)) {
    return { allowedUnits, reason: INVALID_VALUE_REASONS.UNSUPPORTED_UNIT, unit: parsed.unit };
  }
  return { allowedUnits, reason: INVALID_VALUE_REASONS.INVALID };
};

const MESSAGES: Record<InvalidValueReason, (issue: Diagnosis & { tokenType: string }) => string> = {
  [INVALID_VALUE_REASONS.INVALID]: ({ tokenType }) => `Value is not a valid ${tokenType}`,
  [INVALID_VALUE_REASONS.MISSING_UNIT]: ({ allowedUnits }) => `Value has no unit, use ${allowedUnits?.join(' or ')}`,
  [INVALID_VALUE_REASONS.UNSUPPORTED_UNIT]: ({ allowedUnits, unit }) =>
    `Unit "${unit}" is not supported, use ${allowedUnits?.join(' or ')}`,
};

/**
 * Check every token's `$value` against the schema that belongs to its `$type`
 * @param root Theme (or any token tree) to check
 * @param onIssue Called once per invalid token, with `path` relative to `root`, plus the path of the offending token
 */
export const validateTokenValues = (
  root: unknown,
  onIssue: (issue: InvalidTokenValueIssue, tokenPath: TokenPath) => void,
): void => {
  walkTokens(root, (token, path) => {
    if (isLintRuleIgnored(token, LINT_RULES.VALID_TOKEN_VALUE)) {
      return SKIP;
    }
    const schema = TOKEN_TYPE_SCHEMAS[token.$type] ?? BaseDesignTokenSchema;
    if (!schema.safeParse(token).success) {
      const diagnosis = diagnose(token);
      onIssue(
        {
          ...diagnosis,
          actual: token.$value,
          code: 'custom',
          ERROR_CODE: ERROR_CODES.INVALID_TOKEN_VALUE,
          message: MESSAGES[diagnosis.reason]({ ...diagnosis, tokenType: token.$type }),
          path: [...path, '$value'],
          tokenType: token.$type,
        },
        path,
      );
    }
    // Don't recurse into $extensions, those contain token-like copies of other tokens
    return SKIP;
  });
};
