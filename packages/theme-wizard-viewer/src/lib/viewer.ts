import { ContextProvider } from '@lit/context';
import { Theme, themeContext } from '@nl-design-system-community/theme-wizard-app';

type ThemeEntry = {
  path: string;
};

const STORAGE_KEY = 'theme-wizard-viewer:theme';

const fetchJSON = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} (${response.status})`);
  }
  return response.json();
};

// load() instead of the constructor, so the theme counts as modified and the drawer lists its issues
const loadTheme = async (entry: ThemeEntry) => {
  const theme = new Theme();
  theme.load(await fetchJSON(`/themes/${encodeURI(entry.path)}`));
  return theme;
};

const readStoredPath = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const storePath = (path: string) => {
  try {
    localStorage.setItem(STORAGE_KEY, path);
  } catch {
    // Remembering the choice is optional
  }
};

const showError = (status: HTMLElement, error: unknown) => {
  status.textContent = `Het thema kon niet worden geladen: ${(error as Error).message}`;
  status.hidden = false;
};

async function start() {
  const host = document.querySelector<HTMLElement>('#theme-viewer');
  const status = document.querySelector<HTMLElement>('#theme-viewer-status');
  const content = document.querySelector<HTMLTemplateElement>('#theme-viewer-content');
  if (!host || !status || !content) {
    return;
  }

  try {
    const entries: ThemeEntry[] = await fetchJSON('/themes.json');
    const storedPath = readStoredPath();
    const selected = entries.find((entry) => entry.path === storedPath) ?? entries[0];
    if (!selected) {
      throw new Error('themes.json bevat geen thema’s');
    }

    const provider = new ContextProvider(host, { context: themeContext, initialValue: await loadTheme(selected) });
    // The page lives in an inert template until a Theme exists, because consumers expect one on first render
    host.append(content.content.cloneNode(true));
    status.hidden = true;

    const picker = host.querySelector<HTMLSelectElement>('#theme-viewer-picker');
    picker?.append(...entries.map((entry) => new Option(entry.path, entry.path, false, entry === selected)));
    picker?.addEventListener('change', async () => {
      const entry = entries.find((candidate) => candidate.path === picker.value);
      if (!entry) {
        return;
      }
      try {
        provider.setValue(await loadTheme(entry));
        storePath(entry.path);
        status.hidden = true;
      } catch (error) {
        showError(status, error);
      }
    });
  } catch (error) {
    showError(status, error);
  }
}

start();
