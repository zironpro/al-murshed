import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { serviceHref } from "@/lib/routes";

/*
 * Services follow the client's service list: three groups (dictionary `practice.groups`).
 * Each entry in the first two groups has its own page. A group with `page` set (the notary
 * services) is one page, and its entries are sections of it, linked as /services/<page>#<slug>.
 */
export type ServiceGroup = Dictionary["practice"]["groups"][number];
export type ServiceEntry = ServiceGroup["items"][number];
export type ServicePage = { slug: string; title: string; short: string; line: string; group: ServiceGroup };

/** Link for one entry of the service list. */
export const entryHref = (lang: Locale, group: ServiceGroup, item: ServiceEntry) =>
  group.page ? `${serviceHref(lang, group.page)}#${item.slug}` : serviceHref(lang, item.slug);

/** One record per service page, in menu order. */
export function servicePages(dict: Dictionary): ServicePage[] {
  return dict.practice.groups.flatMap((group) =>
    group.page
      ? [{ slug: group.page, title: group.title, short: group.short, line: group.desc, group }]
      : group.items.map((i) => ({ slug: i.slug, title: i.title, short: i.short, line: i.line, group })),
  );
}
