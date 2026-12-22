// Ported from nl-design-system/editor `utils/colorScheme.ts`; keep in sync with inline script in MainLayout.astro
export const COLOR_SCHEME_STORAGE_KEY = 'ma-color-scheme';
export const DARK_COLOR_SCHEME_CLASS = 'ma-theme--color-scheme-dark';
const DARK_COLOR_SCHEME_QUERY = '(prefers-color-scheme: dark)';

export type ColorScheme = 'dark' | 'light';

// `null` represents 'use OS color scheme'
export const getStoredColorScheme = (): ColorScheme | null => {
  try {
    const stored = localStorage.getItem(COLOR_SCHEME_STORAGE_KEY);
    return stored === 'dark' || stored === 'light' ? stored : null;
  } catch {
    return null;
  }
};

const prefersDarkColorScheme = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia(DARK_COLOR_SCHEME_QUERY).matches;

/** Stores the choice, or clears it when it matches the OS preference so the OS is followed again */
export const storeColorScheme = (colorScheme: ColorScheme): void => {
  const systemColorScheme: ColorScheme = prefersDarkColorScheme() ? 'dark' : 'light';
  try {
    if (colorScheme === systemColorScheme) {
      localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    } else {
      localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, colorScheme);
    }
  } catch {
    // localStorage unavailable: choice only lasts for this page view
  }
};

export const isDarkColorScheme = (root: HTMLElement = document.documentElement): boolean =>
  root.classList.contains(DARK_COLOR_SCHEME_CLASS);

export const setDarkColorScheme = (dark: boolean, root: HTMLElement = document.documentElement): void => {
  root.classList.toggle(DARK_COLOR_SCHEME_CLASS, dark);
};

/** Follows OS color scheme changes while the user has no stored choice. Returns a teardown. */
export const watchOsColorScheme = (onChange: (dark: boolean) => void): (() => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return () => {};
  }
  const query = window.matchMedia(DARK_COLOR_SCHEME_QUERY);
  const listener = (event: MediaQueryListEvent) => {
    if (getStoredColorScheme() === null) {
      onChange(event.matches);
    }
  };
  query.addEventListener('change', listener);
  return () => query.removeEventListener('change', listener);
};
