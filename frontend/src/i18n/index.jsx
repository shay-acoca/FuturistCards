import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import fr from './fr';
import he from './he';

export const LANGUAGES = [
  { code: 'en', label: 'English', short: 'EN', dir: 'ltr', locale: 'en-GB' },
  { code: 'fr', label: 'Français', short: 'FR', dir: 'ltr', locale: 'fr-FR' },
  { code: 'he', label: 'עברית', short: 'HE', dir: 'rtl', locale: 'he-IL' },
];
export const DICTIONARIES = { en, fr, he };
const STORAGE_KEY = 'fc-lang';

function initialLanguage() {
  if (typeof window === 'undefined') return 'en';
  const fromUrl = new URLSearchParams(window.location.search).get('lang');
  if (fromUrl && DICTIONARIES[fromUrl]) return fromUrl;
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && DICTIONARIES[saved]) return saved;
  } catch {
    /* storage can be blocked */
  }
  const browser = (navigator.language || 'en').slice(0, 2);
  return DICTIONARIES[browser] ? browser : browser === 'iw' ? 'he' : 'en';
}

export function translate(lang, key, vars) {
  const template = DICTIONARIES[lang]?.[key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name) => (vars[name] ?? `{${name}}`));
}

const I18nContext = createContext(null);

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(initialLanguage);
  const meta = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = meta.dir;
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      /* ignore */
    }
  }, [lang, meta.dir]);

  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);
  const value = useMemo(() => ({ lang, setLang, t, dir: meta.dir, locale: meta.locale }), [lang, t, meta]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n must be used inside I18nProvider');
  return value;
}
