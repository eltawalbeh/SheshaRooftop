export type SiteTheme = 'dark' | 'light' | 'brand';

export const THEME_EVENT = 'shesha:theme';

const THEME_KEY = 'shesha_theme_v1';

export function loadTheme(): SiteTheme {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'light' || stored === 'brand') return stored;
  return 'dark';
}

export function applyTheme(theme: SiteTheme) {
  const html = document.documentElement;
  html.classList.remove('light', 'brand');
  if (theme === 'light') html.classList.add('light');
  else if (theme === 'brand') html.classList.add('brand');
  localStorage.setItem(THEME_KEY, theme);
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: theme }));
}

// Called once on app startup — applies cached theme immediately, then syncs from API
export async function initTheme() {
  applyTheme(loadTheme()); // instant, from localStorage
  try {
    const { fetchThemeFromApi } = await import('./api');
    const remote = await fetchThemeFromApi();
    if (remote && (remote === 'dark' || remote === 'light' || remote === 'brand')) {
      applyTheme(remote as SiteTheme);
    }
  } catch {
    // API unavailable — localStorage theme stays applied
  }
}
