import { useTranslation } from 'react-i18next';
import { APP_CONFIG } from '@/config/app.config';

const LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिन्दी' },
  { code: 'gu', label: 'ગુજરાતી' },
] as const;

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const currentLanguage = (i18n.resolvedLanguage ?? i18n.language).split('-')[0];
  const selectedLanguage = APP_CONFIG.supportedLanguages.includes(
    currentLanguage as (typeof APP_CONFIG.supportedLanguages)[number],
  )
    ? currentLanguage
    : APP_CONFIG.defaultLanguage;

  return (
    <select
      value={selectedLanguage}
      onChange={(event) => {
        void i18n.changeLanguage(event.target.value);
      }}
      aria-label={t('Language')}
      title={t('Language')}
      className="h-9 rounded-lg border border-input bg-background px-2 text-xs text-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 focus-visible:outline-none"
    >
      {LANGUAGE_OPTIONS.map(({ code, label }) => (
        <option key={code} value={code}>
          {label}
        </option>
      ))}
    </select>
  );
}
