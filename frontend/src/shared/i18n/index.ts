import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { telegram } from '../lib/telegram';
import en from './locales/en';
import ru from './locales/ru';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: { translation: typeof ru };
  }
}

const key = 'wishwish.language';
function language() {
  try {
    const saved = localStorage.getItem(key);
    if (saved === 'ru' || saved === 'en') return saved;
  } catch {
    /* Storage is optional in embedded browsers. */
  }
  const locale = telegram?.initDataUnsafe?.user?.language_code || navigator.language;
  return locale?.startsWith('en') ? 'en' : 'ru';
}

i18n.on('languageChanged', (lng) => {
  document.documentElement.lang = lng;
});
void i18n.use(initReactI18next).init({
  resources: { ru: { translation: ru }, en: { translation: en } },
  lng: language(),
  fallbackLng: 'ru',
  supportedLngs: ['ru', 'en'],
  interpolation: { escapeValue: false },
});

export function changeLanguage(lng: string) {
  void i18n.changeLanguage(lng);
  try {
    localStorage.setItem(key, lng);
  } catch {
    /* Continue with the in-memory setting. */
  }
}
