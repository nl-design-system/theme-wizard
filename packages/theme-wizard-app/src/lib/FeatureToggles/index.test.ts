import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  FeatureToggles,
  featureToggleDefaults,
  featureToggles,
  isFeatureEnabled,
  setFeature,
  resetFeature,
  type FeatureId,
} from '.';

const prefix = 'test-toggles';
const TOGGLES_KEY = `v0:${prefix}:JSON:toggles`;
const DEFAULTS_KEY = `v0:${prefix}:JSON:defaults`;

const readStored = (key: string) => JSON.parse(localStorage.getItem(key) ?? 'null');
const writeStored = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const create = <Id extends string>(defaults: Record<Id, boolean>) => new FeatureToggles(defaults, { prefix });

describe('FeatureToggles', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('writes all defaults to storage on first load', () => {
    const toggles = create({ alpha: true, beta: false });
    expect(toggles.isEnabled('alpha')).toBe(true);
    expect(toggles.isEnabled('beta')).toBe(false);
    expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true, beta: false });
    expect(readStored(DEFAULTS_KEY)).toEqual({ alpha: true, beta: false });
  });

  it('persists set() across reloads', () => {
    create({ alpha: true }).set('alpha', false);
    expect(readStored(TOGGLES_KEY)).toEqual({ alpha: false });
    expect(create({ alpha: true }).isEnabled('alpha')).toBe(false);
  });

  it('resets one toggle or all toggles to their defaults', () => {
    const toggles = create({ alpha: true, beta: false });
    toggles.set('alpha', false);
    toggles.set('beta', true);

    toggles.reset('alpha');
    expect(toggles.isEnabled('alpha')).toBe(true);
    expect(toggles.isEnabled('beta')).toBe(true);

    toggles.reset();
    expect(toggles.isEnabled('beta')).toBe(false);
    expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true, beta: false });
  });

  describe('prototype pollution', () => {
    afterEach(() => {
      delete (Object.prototype as Record<string, unknown>)['polluted'];
    });

    it('ignores __proto__ and constructor keys in stored toggles', () => {
      localStorage.setItem(
        TOGGLES_KEY,
        '{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}',
      );
      localStorage.setItem(DEFAULTS_KEY, '{"__proto__":{"polluted":true}}');
      const toggles = create({ alpha: true });
      expect(toggles.isEnabled('alpha')).toBe(true);
      expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
      expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true });
    });

    it('rejects __proto__ as an id from the console', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const toggles = create({ alpha: true });
      toggles.set('__proto__' as 'alpha', true);
      toggles.reset('__proto__' as 'alpha');
      expect(toggles.isEnabled('__proto__' as 'alpha')).toBe(false);
      expect(Object.getPrototypeOf({})).toBe(Object.prototype);
    });

    it('treats ids named after Object.prototype members as plain toggles', () => {
      // Stored defaults know the ids, stored toggles do not: a plain {} lookup would return inherited functions
      writeStored(DEFAULTS_KEY, { constructor: false, toString: true });
      const toggles = create({ constructor: false, toString: true });
      expect(toggles.isEnabled('toString')).toBe(true);
      expect(toggles.isEnabled('constructor')).toBe(false);
      expect(readStored(TOGGLES_KEY)).toEqual({ constructor: false, toString: true });
    });
  });

  it('lists every toggle with its state and default', () => {
    const toggles = create({ alpha: true, beta: false });
    toggles.set('beta', true);
    expect(toggles.list()).toEqual([
      { id: 'alpha', default: true, enabled: true },
      { id: 'beta', default: false, enabled: true },
    ]);
  });

  describe('sync with a new release', () => {
    it('removes toggles that no longer exist and adds new ones', () => {
      create({ alpha: true, removed: true }).set('removed', false);

      create({ added: true, alpha: true });

      expect(readStored(TOGGLES_KEY)).toEqual({ added: true, alpha: true });
      expect(readStored(DEFAULTS_KEY)).toEqual({ added: true, alpha: true });
    });

    it('adopts a changed default when the user never overrode it', () => {
      create({ alpha: false });
      expect(create({ alpha: true }).isEnabled('alpha')).toBe(true);
    });

    it('keeps a user override when the default changes', () => {
      create({ alpha: false, beta: true }).set('alpha', true);
      const toggles = create({ alpha: true, beta: false });
      // alpha now equals the new default, beta follows its new default
      expect(toggles.isEnabled('alpha')).toBe(true);
      expect(toggles.isEnabled('beta')).toBe(false);

      toggles.set('beta', true);
      expect(create({ alpha: false, beta: false }).isEnabled('beta')).toBe(true);
    });
  });

  describe('editing storage in devtools', () => {
    it('respects a hand-edited value after reload', () => {
      create({ alpha: true });
      writeStored(TOGGLES_KEY, { alpha: false });
      expect(create({ alpha: true }).isEnabled('alpha')).toBe(false);
    });

    it('repairs non-boolean values', () => {
      create({ alpha: true });
      writeStored(TOGGLES_KEY, { alpha: 'nope' });
      create({ alpha: true });
      expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true });
    });

    it('repairs malformed JSON', () => {
      localStorage.setItem(TOGGLES_KEY, '{broken');
      expect(create({ alpha: true }).isEnabled('alpha')).toBe(true);
      expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true });
    });

    it('picks up changes from another tab', () => {
      const toggles = create({ alpha: true });
      const callback = vi.fn();
      toggles.subscribe(callback);

      writeStored(TOGGLES_KEY, { alpha: false });
      globalThis.dispatchEvent(new StorageEvent('storage', { key: TOGGLES_KEY }));

      expect(callback).toHaveBeenCalled();
      expect(toggles.isEnabled('alpha')).toBe(false);
    });
  });

  describe('subscribe', () => {
    it('notifies on set and reset until unsubscribed', () => {
      const toggles = create({ alpha: true });
      const callback = vi.fn();
      const unsubscribe = toggles.subscribe(callback);

      toggles.set('alpha', false);
      toggles.reset();
      expect(callback).toHaveBeenCalledTimes(2);

      unsubscribe();
      toggles.set('alpha', false);
      expect(callback).toHaveBeenCalledTimes(2);
    });
  });

  describe('invalid input', () => {
    it('warns and returns false for unknown ids', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const toggles = create({ alpha: true }) as FeatureToggles<string>;
      expect(toggles.isEnabled('unknown')).toBe(false);
      toggles.set('unknown', true);
      expect(readStored(TOGGLES_KEY)).toEqual({ alpha: true });
      expect(warn).toHaveBeenCalledTimes(2);
    });

    it('ignores non-boolean values passed to set()', () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const toggles = create({ alpha: true });
      toggles.set('alpha', 'false' as unknown as boolean);
      expect(toggles.isEnabled('alpha')).toBe(true);
      expect(warn).toHaveBeenCalledOnce();
    });
  });
});

describe('default feature toggles', () => {
  beforeEach(() => {
    resetFeature();
  });

  afterEach(() => {
    resetFeature();
  });

  it('exposes the singleton on window for devtools', () => {
    expect(window.wizardFeatureToggles).toBe(featureToggles);
  });

  it('starts with the configured defaults', () => {
    for (const [id, enabled] of Object.entries(featureToggleDefaults)) {
      expect(isFeatureEnabled(id as FeatureId)).toBe(enabled);
    }
  });

  it('changes toggles through the function exports and the window global', () => {
    setFeature('scraper-minimum-loading-time', true);
    expect(window.wizardFeatureToggles?.isEnabled('scraper-minimum-loading-time')).toBe(true);

    window.wizardFeatureToggles?.set('scraper-minimum-loading-time', false);
    expect(isFeatureEnabled('scraper-minimum-loading-time')).toBe(false);
  });
});
