import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('sahulat_lang') || 'en');
  const [theme, setTheme] = useState(() => localStorage.getItem('sahulat_theme') ||
    (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ur' ? 'rtl' : 'ltr';
    localStorage.setItem('sahulat_lang', lang);
  }, [lang]);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('sahulat_theme', theme);
  }, [theme]);

  const t = useCallback((k) => translations[lang]?.[k] ?? translations.en[k] ?? k, [lang]);
  const value = useMemo(() => ({ lang, setLang, theme, setTheme, t, toggleTheme: () => setTheme((p) => (p === 'dark' ? 'light' : 'dark')) }), [lang, theme, t]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
