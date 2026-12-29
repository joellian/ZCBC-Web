import { useEffect, useState } from 'react';

/** Also read by the small script in index.html; keep the two in step. */
const STORAGE_KEY = 'zcbc.theme';

const savedTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light'; // storage can be blocked; the button still works
  }
};

/**
 * The public site's light or dark mode, remembered in the visitor's browser.
 * Sets data-theme on <html>, which switches the colours in App.css. Used once,
 * by PublicLayout, so the admin always stays light.
 */
export function useTheme() {
  const [theme, setTheme] = useState(savedTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not remembered, which is fine.
    }
  };

  return [theme, toggleTheme];
}
