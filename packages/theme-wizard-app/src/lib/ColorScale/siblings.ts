import { extractRef, isRef, isTokenGroup, isTokenLike } from '@nl-design-system-community/design-tokens-schema';

// Returns the group path every token in `group` references, e.g. '{basis.color.accent-1.x}' → 'basis.color.accent-1'
export function getRefTargetGroup(group: unknown): string | undefined {
  if (!isTokenGroup(group)) {
    return undefined;
  }

  // target to compare all values against: if some token has a different target, not the whole group points to another.
  let target: string | undefined;

  for (const [key, token] of Object.entries(group)) {
    if (key.startsWith('$')) {
      continue;
    }
    if (!isTokenLike(token) || !isRef(token.$value)) {
      return undefined;
    }
    const parent = extractRef(token.$value).split('.').slice(0, -1).join('.');
    if (target !== undefined && parent !== target) {
      return undefined;
    }
    target = parent;
  }

  return target;
}

/**
 * Given a color scale group path (e.g. 'basis.color.accent-1') and its parent group object
 * (e.g. the 'basis.color' group), returns the paths of sibling groups whose every token is
 * a reference into the target group (e.g. 'basis.color.accent-2' → [{basis.color.accent-2.color-default}, ...]).
 *
 * Used to propagate the colorscale seed extension to groups that "follow" the updated scale.
 *
 * @example
 * const parentGroup = {
 *   'accent-1': {
 *     'bg-document': { $type: 'color', $value: '#ffffff' },
 *     'color-default': { $type: 'color', $value: '#000000' },
 *   },
 *   'accent-2': {
 *     'bg-document': { $type: 'color', $value: '{basis.color.accent-1.bg-document}' },
 *     'color-default': { $type: 'color', $value: '{basis.color.accent-1.color-default}' },
 *   },
 *   'accent-3': {
 *     'bg-document': { $type: 'color', $value: '#ff0000' },
 *     'color-default': { $type: 'color', $value: '#00ff00' },
 *   },
 * };
 * getSiblingGroupsWithOnlyRefsTo('basis.color.accent-1', parentGroup);
 * // → ['basis.color.accent-2']
 */
export function getSiblingGroupsWithOnlyRefsTo(groupPath: string, parentGroup: unknown): string[] {
  if (!isTokenGroup(parentGroup)) {
    return [];
  }

  const path = groupPath.split('.');
  const selfKey = path.at(-1);
  const parentPath = path.slice(0, -1).join('.');

  return Object.entries(parentGroup)
    .filter(([siblingKey, siblingGroup]) => siblingKey !== selfKey && getRefTargetGroup(siblingGroup) === groupPath)
    .map(([siblingKey]) => `${parentPath}.${siblingKey}`);
}

/**
 * Drops each group matching `prefixes` that is entirely composed of references into an earlier
 * group in `groupKeys`, e.g. `accent-2` entirely re-pointing at `accent-1`.
 */
export function filterRedundantGroups(
  groupKeys: string[],
  tokens: unknown,
  prefixes: string[],
  basePath = 'basis.color.',
): string[] {
  const seenGroupKeys: string[] = [];
  const cleanBasePath = basePath === '' || basePath.endsWith('.') ? basePath : `${basePath}.`;

  return groupKeys.filter((groupKey) => {
    const isRedundant =
      prefixes.some((prefix) => groupKey.startsWith(prefix)) &&
      seenGroupKeys.some((seenGroupKey) =>
        getSiblingGroupsWithOnlyRefsTo(`${cleanBasePath}${seenGroupKey}`, tokens).includes(
          `${cleanBasePath}${groupKey}`,
        ),
      );

    seenGroupKeys.push(groupKey);
    return !isRedundant;
  });
}
