import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  COLOR_SCHEME_STORAGE_KEY,
  DARK_COLOR_SCHEME_CLASS,
  getStoredColorScheme,
  isDarkColorScheme,
  setDarkColorScheme,
  storeColorScheme,
  watchOsColorScheme,
} from './color-scheme';

const mockMatchMedia = () => {
  const query = new EventTarget() as MediaQueryList;
  vi.spyOn(window, 'matchMedia').mockReturnValue(query);
  return (matches: boolean) => query.dispatchEvent(Object.assign(new Event('change'), { matches }));
};

describe('color-scheme', () => {
  afterEach(() => {
    localStorage.removeItem(COLOR_SCHEME_STORAGE_KEY);
    document.documentElement.classList.remove(DARK_COLOR_SCHEME_CLASS);
    vi.restoreAllMocks();
  });

  it('toggles the dark class on the document root', () => {
    setDarkColorScheme(true);
    expect(document.documentElement.classList.contains(DARK_COLOR_SCHEME_CLASS)).toBe(true);
    expect(isDarkColorScheme()).toBe(true);

    setDarkColorScheme(false);
    expect(isDarkColorScheme()).toBe(false);
  });

  it('stores and reads the chosen color scheme', () => {
    expect(getStoredColorScheme()).toBeNull();
    storeColorScheme('dark');
    expect(getStoredColorScheme()).toBe('dark');
  });

  it('ignores unknown stored values', () => {
    localStorage.setItem(COLOR_SCHEME_STORAGE_KEY, 'sepia');
    expect(getStoredColorScheme()).toBeNull();
  });

  it('follows OS changes while no choice is stored', () => {
    const emitChange = mockMatchMedia();
    const onChange = vi.fn();
    const stop = watchOsColorScheme(onChange);

    emitChange(true);
    expect(onChange).toHaveBeenCalledWith(true);

    stop();
    emitChange(false);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('ignores OS changes once a choice is stored', () => {
    const emitChange = mockMatchMedia();
    const onChange = vi.fn();
    watchOsColorScheme(onChange);

    storeColorScheme('light');
    emitChange(true);
    expect(onChange).not.toHaveBeenCalled();
  });
});
