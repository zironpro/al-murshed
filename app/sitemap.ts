import type { MetadataRoute } from "next";
import { defaultLocale, enabledLocales, multilingual } from "@/i18n/config";
import en from "@/i18n/dictionaries/en";
import { servicePages } from "@/lib/services";
import { SITE_URL } from "@/lib/site";

/** Locale-less paths of every page ("" is the home page). */
const PAGES = [
  "",
  "the-firm",
  "services",
  ...servicePages(en).map((p) => `services/${p.slug}`),
  "join-us",
  "news-room",
  "contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (lang: string, path: string) => `${SITE_URL}/${lang}${path ? `/${path}` : ""}`;
  return PAGES.flatMap((path) =>
    enabledLocales.map((lang) => ({
      url: url(lang, path),
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: (path === "" ? 1 : path.startsWith("services/") ? 0.7 : 0.8) - (lang === defaultLocale ? 0 : 0.1),
      ...(multilingual && {
        alternates: { languages: Object.fromEntries(enabledLocales.map((l) => [l, url(l, path)])) },
      }),
    })),
  );
}
