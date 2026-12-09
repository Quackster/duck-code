import { createI18n, type I18n } from 'vue-i18n';
import en from './locales/en';

export const messages = { en };

export function detect(): 'en' {
  return 'en';
}

export type KimiI18n = I18n<typeof messages, {}, {}, string, false>;

export function createKimiI18n(opts: { locale?: string } = {}): KimiI18n {
  return createI18n({
    legacy: false,
    locale: opts.locale ?? 'en',
    fallbackLocale: 'en',
    messages,
    warnHtmlMessage: false,
  });
}
