import type { Metadata } from "next";
import { defaultLocale, enabledLocales, multilingual, type Locale } from "@/i18n/config";
import { IMAGES } from "@/lib/site";

/** Metadata for an inner page. `path` is locale-less, e.g. "services/arbitration". */
export function pageMetadata({
  lang,
  path,
  title,
  description,
  brand,
}: {
  lang: Locale;
  path: string;
  title: string;
  description: string;
  brand: string;
}): Metadata {
  const url = `/${lang}/${path}`;
  const fullTitle = `${title} | ${brand}`;
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical: url,
      ...(multilingual && {
        languages: {
          ...Object.fromEntries(enabledLocales.map((l) => [l, `/${l}/${path}`])),
          "x-default": `/${defaultLocale}/${path}`,
        },
      }),
    },
    openGraph: {
      type: "website",
      url,
      siteName: brand,
      title: fullTitle,
      description,
      locale: lang === "ar" ? "ar_AE" : "en_AE",
      images: [{ url: IMAGES.og, width: 1200, height: 630, alt: brand }],
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images: [IMAGES.og] },
  };
}
