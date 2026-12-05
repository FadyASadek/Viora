import type { Lang, Localized } from '@/types/viora';
import { normalizeBasePath, SITE_CONFIG, withBase } from '@/lib/config';
import enDict from '@/i18n/en.json';
import deDict from '@/i18n/de.json';
import ruDict from '@/i18n/ru.json';

export const SUPPORTED_LANGS: readonly Lang[] = ['en', 'de', 'ru'] as const;

export const LANG_META: Record<Lang, { code: Lang; label: string; nativeName: string; hreflang: string }> = {
  en: { code: 'en', label: 'EN', nativeName: 'English', hreflang: 'en' },
  de: { code: 'de', label: 'DE', nativeName: 'Deutsch', hreflang: 'de' },
  ru: { code: 'ru', label: 'RU', nativeName: 'Русский', hreflang: 'ru' },
};

type Dict = Record<string, string>;

const DICTS: Record<Lang, Dict> = {
  en: enDict,
  de: deDict,
  ru: ruDict,
};

export function t(
  lang: Lang,
  key: string,
  vars?: Record<string, string | number>,
): string {
  const template = DICTS[lang][key] ?? DICTS.en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) =>
    vars[name] !== undefined ? String(vars[name]) : `{${name}}`,
  );
}

export function localize<T>(
  field: Localized<T>,
  lang: Lang,
): { value: T; isFallback: boolean } {
  const translated = field[lang];
  if (translated !== undefined) {
    return { value: translated, isFallback: false };
  }
  return { value: field.en, isFallback: lang !== 'en' };
}

export function langPath(lang: Lang, subPath: string = ''): string {
  const cleanSub = subPath.replace(/^\/+/, '');
  if (!cleanSub) {
    return withBase(`/${lang}/`);
  }
  return withBase(`/${lang}/${cleanSub}`);
}

export function switchLangUrl(
  currentPathname: string,
  targetLang: Lang,
  basePath: string = SITE_CONFIG.basePath,
): string {
  const cleanBase = normalizeBasePath(basePath);
  let relative = currentPathname;
  if (cleanBase !== '/' && relative.startsWith(cleanBase)) {
    relative = `/${relative.slice(cleanBase.length)}`;
  }
  const match = /^\/(en|de|ru)(\/.*)?$/i.exec(relative);
  if (match) {
    const rest = match[2] ?? '/';
    const normalizedRest = rest.startsWith('/') ? rest : `/${rest}`;
    return withBase(`/${targetLang}${normalizedRest}`, cleanBase);
  }
  return withBase(`/${targetLang}/`, cleanBase);
}

export function getCategorySlug(category: 'sea' | 'desert' | 'private' | 'day-trip'): string {
  switch (category) {
    case 'sea':
      return 'sea-trips';
    case 'desert':
      return 'desert-safaris';
    case 'private':
      return 'private-boats';
    case 'day-trip':
      return 'day-trips';
  }
}
