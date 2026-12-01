import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { APP_CONFIG } from '@/config/app.config';
import { en, gu, hi } from './resources';

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      hi: { translation: hi },
      gu: { translation: gu },
    },
    fallbackLng: APP_CONFIG.defaultLanguage,
    supportedLngs: APP_CONFIG.supportedLanguages,
    load: 'languageOnly',
    keySeparator: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      lookupLocalStorage: 'enterprise-admin-language',
      caches: ['localStorage'],
    },
  });

i18n.on('languageChanged', (language) => {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language.split('-')[0];
  }
});

export default i18n;
