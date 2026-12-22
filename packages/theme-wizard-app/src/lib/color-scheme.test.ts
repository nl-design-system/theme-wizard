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

const mockMatchMedia = (initialMatches = false) => {
  const query = Object.assign(new EventTarget(), { matches: initialMatches }) as MediaQueryList;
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

  it('stores and reads a choice that differs from the OS preference', () => {
    mockMatchMedia(false);
    expect(getStoredColorScheme()).toBeNull();
    storeColorScheme('dark');
    expect(getStoredColorScheme()).toBe('dark');
  });

  it('clears the stored choice when it matches the OS preference', () => {
    mockMatchMedia(true);
    storeColorScheme('light');
    expect(getStoredColorScheme()).toBe('light');

    storeColorScheme('dark');
    expect(localStorage.getItem(COLOR_SCHEME_STORAGE_KEY)).toBeNull();
  });

  it('follows OS changes again after toggling back to the OS preference', () => {
    const emitChange = mockMatchMedia(false);
    const onChange = vi.fn();
    watchOsColorScheme(onChange);

    storeColorScheme('dark');
    storeColorScheme('light');
    emitChange(true);
    expect(onChange).toHaveBeenCalledWith(true);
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
    const emitChange = mockMatchMedia(true);
    const onChange = vi.fn();
    watchOsColorScheme(onChange);

    storeColorScheme('light');
    emitChange(true);
    expect(onChange).not.toHaveBeenCalled();
  });
});
