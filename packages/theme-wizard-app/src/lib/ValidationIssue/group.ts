import { ERROR_CODES, resolveRef, TokenGroup } from '@nl-design-system-community/design-tokens-schema';
import type ValidationIssue from './index';
import type { ErrorCode } from './index';

const { compare } = new Intl.Collator();

export type ValidationIssueGroup = {
  /** Error code, plus the resolved token pair for contrast issues. */
  id: string;
  code: ErrorCode;
  /** Issues in this group, without the redundant opposite of an A→B / B→A pair. */
  issues: ValidationIssue[];
  /** Preferably an issue on a token that is not a reference itself. */
  representative: ValidationIssue;
};

/** Path at the end of the reference chain; `resolveRef` records each step in `visited`. */
const resolvePath = (path: string, tokens: TokenGroup): string => {
  const visited = new Set<string>();
  resolveRef(tokens, `{${path}}`, visited);
  return [...visited].at(-1) ?? path;
};

/** Order-independent key for a set of token paths. */
const pairKey = (paths: string[]): string => paths.toSorted(compare).join('|');

/** Keeps only the first issue of an A→B / B→A pair; both describe the same failing check. */
const withoutOpposites = (issues: ValidationIssue[]): ValidationIssue[] => {
  const seen = new Set<string>();
  return issues.filter((issue) => {
    if (issue.referredToken === undefined) {
      return true;
    }
    const key = pairKey([issue.path, issue.referredToken]);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

/** Contrast issues group by the token pair they resolve to; all others by error code. */
const groupKey = (issue: ValidationIssue, tokens: TokenGroup): string => {
  if (issue.code !== ERROR_CODES.INSUFFICIENT_CONTRAST || !issue.tokens?.length) {
    return issue.code;
  }
  const resolvedPaths = issue.tokens.map((path) => resolvePath(path, tokens));
  return `${issue.code}:${pairKey(resolvedPaths)}`;
};

const isReference = (path: string, tokens: TokenGroup): boolean => resolvePath(path, tokens) !== path;

const toGroup = (id: string, groupIssues: ValidationIssue[], tokens: TokenGroup): ValidationIssueGroup => {
  const issues = withoutOpposites(groupIssues);
  const representative = issues.find(({ path }) => !isReference(path, tokens)) ?? issues[0];
  return { id, code: representative.code, issues, representative };
};

const byCodeThenId = (a: ValidationIssueGroup, b: ValidationIssueGroup): number =>
  compare(a.code, b.code) || compare(a.id, b.id);

export const groupValidationIssues = (issues: ValidationIssue[], tokens: TokenGroup): ValidationIssueGroup[] => {
  const issuesByKey = Map.groupBy(issues, (issue) => groupKey(issue, tokens));
  const groups = [...issuesByKey].map(([id, groupIssues]) => toGroup(id, groupIssues, tokens));
  return groups.sort(byCodeThenId);
};
