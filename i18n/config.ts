/** Every language the site is built for (copy lives in i18n/dictionaries). */
export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/**
 * Languages currently published. Remove "ar" to take the Arabic site offline
 * (its URLs then redirect to English and the toggle, hreflang tags and sitemap entries disappear).
 */
export const enabledLocales: readonly Locale[] = ["en", "ar"];
export const multilingual = enabledLocales.length > 1;

export const isLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);
export const isEnabledLocale = (value: string): value is Locale =>
  (enabledLocales as readonly string[]).includes(value);

/** A route's [lang] param as a published locale. */
export const toLocale = (value: string): Locale => (isEnabledLocale(value) ? value : defaultLocale);

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

/** Intl locale tags. Arabic keeps Western digits, as is common in the UAE. */
export const intlLocale: Record<Locale, string> = {
  en: "en-AE",
  ar: "ar-AE-u-nu-latn",
};
