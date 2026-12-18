import Link from "next/link";
import { ArrowUp, BadgeCheck, Mail, MapPin, Phone } from "lucide-react";
import Logo, { LogoWord } from "@/components/ui/Logo";
import { FacebookIcon, InstagramIcon, LinkedInIcon } from "@/components/ui/icons";
import { SITE } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";

export default function Footer({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const socials = [
    { href: SITE.socials.facebook, label: "Facebook", Icon: FacebookIcon },
    { href: SITE.socials.instagram, label: "Instagram", Icon: InstagramIcon },
    { href: SITE.socials.linkedin, label: "LinkedIn", Icon: LinkedInIcon },
  ];
  const heading = "mb-5 text-[11px] font-semibold uppercase tracking-[0.22em] text-bronze";
  const link = "text-[15px] text-charcoal/75 transition-colors hover:text-bronze";

  return (
    <footer className="relative overflow-hidden px-5 pb-8 pt-24 sm:px-8 lg:px-12 lg:pt-32">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 border-b border-charcoal/10 pb-16 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <span role="img" aria-label={dict.brand.full}>
              <Logo size={56} />
            </span>
            <p className="mt-6 max-w-sm text-[15px] leading-relaxed text-muted">{dict.footer.blurb}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {dict.credentials.items
                .filter((c) => c.valid)
                .map((c) => (
                  <li key={c.id}>
                    <Link
                      href={`/${lang}/the-firm#certificates`}
                      className="inline-flex items-center gap-2 rounded-full border border-bronze/25 bg-white/50 px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-bronze transition-colors hover:border-bronze hover:bg-bronze hover:text-ivory rtl:text-[12px] rtl:tracking-normal"
                    >
                      <BadgeCheck className="size-3.5" strokeWidth={2} aria-hidden />
                      {c.kind}
                    </Link>
                  </li>
                ))}
            </ul>
            <p className={`${heading} mt-8 mb-3`}>{dict.footer.follow}</p>
            <ul className="flex gap-2">
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${label} ${dict.a11y.newTab}`}
                    className="grid size-11 place-items-center rounded-full border border-charcoal/12 bg-white/40 text-charcoal transition-colors duration-300 hover:border-bronze hover:bg-bronze hover:text-ivory"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label={dict.footer.explore} className="lg:col-span-2">
            <p className={heading}>{dict.footer.explore}</p>
            <ul className="space-y-3">
              {dict.nav.items.map((i) => (
                <li key={i.id}>
                  <Link href={i.id === "home" ? `/${lang}` : `/${lang}/${i.id}`} className={link}>
                    {i.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-3">
            <p className={heading}>{dict.footer.practices}</p>
            <ul className="space-y-3">
              {/* The three service areas, named as in the main menu */}
              {dict.practice.groups.map((g) => (
                <li key={g.id}>
                  <Link href={`/${lang}/services#${g.id}`} className={link}>
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <address className="not-italic lg:col-span-3">
            <p className={heading}>{dict.footer.contact}</p>
            <ul className="space-y-4 text-[15px]">
              <li>
                <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className={`flex gap-3 ${link}`}>
                  <MapPin className="mt-0.5 size-4 shrink-0 text-bronze" strokeWidth={1.6} aria-hidden />
                  <span>
                    {dict.footer.address[0]}
                    <br />
                    {dict.footer.address[1]}
                    <br />
                    <span dir="auto">{dict.footer.poBox}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={SITE.phoneHref} className={`flex items-center gap-3 ${link}`}>
                  <Phone className="size-4 shrink-0 text-bronze" strokeWidth={1.6} aria-hidden />
                  <span dir="ltr">{SITE.phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${SITE.email}`} className={`flex items-center gap-3 ${link}`}>
                  <Mail className="size-4 shrink-0 text-bronze" strokeWidth={1.6} aria-hidden />
                  <span>{SITE.email}</span>
                </a>
              </li>
            </ul>
          </address>
        </div>

        <div className="flex flex-col gap-5 py-7 text-[13px] text-muted md:flex-row md:items-center md:justify-between">
          <p>{dict.footer.copyright}</p>
          <div className="flex items-center gap-6">
            {/* PLACEHOLDER: link to real policy pages once provided. */}
            <a href="#" className="transition-colors hover:text-bronze">
              {dict.footer.privacy}
            </a>
            <a href="#" className="transition-colors hover:text-bronze">
              {dict.footer.disclaimer}
            </a>
            <a
              href="#main"
              aria-label={dict.a11y.backToTop}
              className="grid size-10 place-items-center rounded-full border border-charcoal/15 text-charcoal transition-colors hover:border-bronze hover:bg-bronze hover:text-ivory"
            >
              <ArrowUp className="size-4" strokeWidth={1.7} aria-hidden />
            </a>
          </div>
        </div>

        <div aria-hidden="true" data-reveal="fade" className="pointer-events-none mt-6 select-none text-bronze opacity-40">
          <LogoWord lang={lang} outline className={`mx-auto h-auto w-full ${lang === "ar" ? "max-w-[820px]" : "max-w-[1400px]"}`} />
        </div>
      </div>
    </footer>
  );
}
