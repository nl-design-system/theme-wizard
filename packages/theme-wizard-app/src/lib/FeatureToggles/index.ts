import PersistentStorage from '../PersistentStorage';
import { featureToggleDefaults, type FeatureId } from './config';

export { featureToggleDefaults, type FeatureId } from './config';

type ToggleMap = Record<string, boolean>;

export type FeatureToggleState = { default: boolean; enabled: boolean; id: string };

const TOGGLES_KEY = 'toggles';
const DEFAULTS_KEY = 'defaults';
const CHANGE_EVENT = 'change';

// Null-prototype map so ids like `__proto__` or `toString` never touch Object.prototype
const createToggleMap = <Id extends string>(entries: Iterable<[Id, boolean]>): Record<Id, boolean> => {
  const map = Object.create(null) as Record<Id, boolean>;
  for (const [id, enabled] of entries) {
    map[id] = enabled;
  }
  return map;
};

export class FeatureToggles<Id extends string = FeatureId> {
  readonly #defaults: Record<Id, boolean>;
  readonly #storage: PersistentStorage;
  readonly #events = new EventTarget();
  #toggles: Record<Id, boolean>;

  constructor(defaults: Record<Id, boolean>, { prefix = 'feature-toggles' }: { prefix?: string } = {}) {
    this.#defaults = createToggleMap(Object.entries(defaults) as [Id, boolean][]);
    // Another tab changed the toggles
    this.#storage = new PersistentStorage({
      onChange: () => {
        this.#toggles = this.#reconcile();
        this.#notify();
      },
      prefix,
    });
    this.#toggles = this.#reconcile();
    this.#persist();
  }

  isEnabled(id: Id): boolean {
    if (!this.#isKnown(id)) {
      return false;
    }
    return this.#toggles[id];
  }

  set(id: Id, enabled: boolean) {
    if (!this.#isKnown(id)) {
      return;
    }
    if (typeof enabled !== 'boolean') {
      console.warn(`Feature toggle "${id}" can only be set to true or false.`);
      return;
    }
    this.#toggles[id] = enabled;
    this.#persist();
    this.#notify();
  }

  reset(id?: Id) {
    if (id === undefined) {
      this.#toggles = createToggleMap(Object.entries(this.#defaults) as [Id, boolean][]);
    } else if (this.#isKnown(id)) {
      this.#toggles[id] = this.#defaults[id];
    } else {
      return;
    }
    this.#persist();
    this.#notify();
  }

  list(): FeatureToggleState[] {
    return this.#ids().map((id) => ({ id, default: this.#defaults[id], enabled: this.#toggles[id] }));
  }

  subscribe(callback: () => void): () => void {
    this.#events.addEventListener(CHANGE_EVENT, callback);
    return () => this.#events.removeEventListener(CHANGE_EVENT, callback);
  }

  /** Merge stored toggles with the config: drop removed ids, add new ids, keep only real user overrides. */
  #reconcile(): Record<Id, boolean> {
    const stored = this.#read(TOGGLES_KEY);
    const previousDefaults = this.#read(DEFAULTS_KEY);
    return createToggleMap(
      this.#ids().map((id) => {
        const storedEnabled = stored[id];
        const isUserOverride = storedEnabled !== undefined && storedEnabled !== previousDefaults[id];
        return [id, isUserOverride ? storedEnabled : this.#defaults[id]];
      }),
    );
  }

  #persist() {
    this.#storage.setJSON(TOGGLES_KEY, this.#toggles);
    this.#storage.setJSON(DEFAULTS_KEY, this.#defaults);
  }

  #read(key: string): ToggleMap {
    let value: unknown;
    try {
      value = this.#storage.getJSON(key);
    } catch {
      return createToggleMap([]);
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return createToggleMap([]);
    }
    return createToggleMap(
      Object.entries(value).filter((entry): entry is [string, boolean] => typeof entry[1] === 'boolean'),
    );
  }

  #ids(): Id[] {
    return Object.keys(this.#defaults) as Id[];
  }

  #isKnown(id: string): id is Id {
    if (Object.hasOwn(this.#defaults, id)) {
      return true;
    }
    console.warn(`Unknown feature toggle "${id}". Known toggles: ${this.#ids().join(', ')}`);
    return false;
  }

  #notify() {
    this.#events.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export const featureToggles = new FeatureToggles(featureToggleDefaults);

export const isFeatureEnabled = (id: FeatureId) => featureToggles.isEnabled(id);
export const setFeature = (id: FeatureId, enabled: boolean) => featureToggles.set(id, enabled);
export const resetFeature = (id?: FeatureId) => featureToggles.reset(id);
export const onFeatureToggleChange = (callback: () => void) => featureToggles.subscribe(callback);

declare global {
  interface Window {
    wizardFeatureToggles?: FeatureToggles;
  }
}

// Devtools access: wizardFeatureToggles.list() / .set(id, enabled) / .reset(id?)
if (typeof window !== 'undefined') {
  window.wizardFeatureToggles = featureToggles;
}
