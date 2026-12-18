import type { Locale } from "@/i18n/config";

/**
 * Turns a locale-less app path into a real href:
 * "/" → "/en", "/#assessment" → "/en#assessment", "/the-firm#chairman" → "/en/the-firm#chairman".
 * Anything else ("#book", "tel:", "https://…") is returned unchanged.
 */
export function localize(lang: Locale, href: string) {
  if (!href.startsWith("/")) return href;
  if (href === "/" || href.startsWith("/#")) return `/${lang}${href.slice(1)}`;
  return `/${lang}${href}`;
}

/** Same page in another language: "/en/services/arbitration" → "/ar/services/arbitration". */
export function swapLocale(pathname: string, to: Locale) {
  const parts = pathname.split("/");
  parts[1] = to;
  return parts.join("/") || `/${to}`;
}

export const serviceHref = (lang: Locale, slug: string) => `/${lang}/services/${slug}`;
