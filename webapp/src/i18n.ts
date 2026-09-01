import en from '../i18n/en.json';
import ja from '../i18n/ja.json';

const translations: Record<string, Record<string, string>> = {en, ja};

export function getTranslations(locale: string): Record<string, string> {
    return translations[locale] ?? {};
}
