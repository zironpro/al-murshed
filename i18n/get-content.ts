import "server-only";
import type { Locale } from "./config";
import type { PageContent } from "./content/en";

const content: Record<Locale, () => Promise<PageContent>> = {
  en: () => import("./content/en").then((m) => m.default),
  ar: () => import("./content/ar").then((m) => m.default),
};

/** Inner-page copy: loaded on the server only, so it never enters client bundles. */
export const getContent = (locale: Locale) => content[locale]();
export type { PageContent };
