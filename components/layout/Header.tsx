"use client";

import { useEffect, useRef, useState, type AnchorHTMLAttributes } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Mail, MapPin, Menu, Phone, Plus, X } from "lucide-react";
import Logo from "@/components/ui/Logo";
import { PillLink } from "@/components/ui/primitives";
import { practiceIcons, WhatsAppIcon } from "@/components/ui/icons";
import Magnetic from "@/components/motion/Magnetic";
import { getLenis } from "@/components/providers/SmoothScroll";
import { SITE, whatsappLink } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";
import { enabledLocales, multilingual, type Locale } from "@/i18n/config";
import { localize, swapLocale } from "@/lib/routes";
import { entryHref } from "@/lib/services";

type MegaKey = keyof Dictionary["nav"]["mega"];

export default function Header({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const pathname = usePathname();
  const section = pathname.split("/")[2]; // undefined on the home page
  const [scrolled, setScrolled] = useState(false);
  const [scrollActive, setScrollActive] = useState("home");
  const active = section ?? scrollActive;
  const [open, setOpen] = useState(false); // mobile menu
  const [mega, setMega] = useState<string | null>(null); // desktop mega menu
  const [accordion, setAccordion] = useState<string | null>(null); // mobile sub-menu
  const closeTimer = useRef(0);
  const other = enabledLocales.find((l) => l !== lang);
  const nav = dict.nav;

  const showMega = (id: string) => {
    window.clearTimeout(closeTimer.current);
    setMega(id);
  };
  const hideMegaSoon = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMega(null), 160);
  };
  const closeMega = () => {
    window.clearTimeout(closeTimer.current);
    setMega(null);
  };

  // Glass background once the page has scrolled; a scroll also dismisses the mega menu.
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
      setMega(null);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Home page: highlight the nav pill for the section under the viewport centre (rAF-throttled).
  useEffect(() => {
    if (section) return;
    // Sections without their own nav pill map onto the closest one.
    const alias: Record<string, string> = { assessment: "services", "why-us": "the-firm", certificates: "the-firm", chairman: "the-firm", leadership: "the-firm", team: "the-firm" };
    const ids = ["home", "the-firm", "services", "assessment", "why-us", "certificates", "chairman", "leadership", "team", "join-us", "news-room", "contact"];
    let frame = 0;
    const update = () => {
      frame = 0;
      const mid = window.innerHeight / 2;
      for (const id of ids) {
        const r = document.getElementById(id)?.getBoundingClientRect();
        if (r && r.top <= mid && r.bottom >= mid) {
          setScrollActive(alias[id] ?? id);
          return;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [section]);

  // Mobile menu: lock scroll. Escape closes either menu.
  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      setMega(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const services = dict.practice.groups;
  const contactLinks = [
    { label: nav.contactLabels.call, hint: SITE.phoneDisplay, href: SITE.phoneHref },
    { label: nav.contactLabels.email, hint: SITE.email, href: `mailto:${SITE.email}` },
    { label: nav.contactLabels.visit, hint: dict.footer.address[1], href: SITE.mapUrl },
  ];

  const pageHref = (id: string) => (id === "home" ? `/${lang}` : `/${lang}/${id}`);

  /** Links for a tab (used by the mobile accordion; the desktop panels lay them out richly). Services are grouped separately. */
  const linksFor = (id: string) => {
    if (id === "contact") return contactLinks;
    return nav.mega[id as MegaKey].links;
  };

  const featureCard = (
    <div className="flex h-full flex-col rounded-[24px] bg-charcoal p-6 text-ivory">
      <p className="text-[18px] font-semibold leading-snug">{nav.feature.title}</p>
      <p className="mt-2 text-[13.5px] leading-relaxed text-ivory/70">{nav.feature.text}</p>
      <div className="mt-auto pt-5">
        <PillLink href="#contact" data-book onClick={closeMega} size="sm" arrow={false} className="whitespace-nowrap">
          {nav.book}
        </PillLink>
      </div>
    </div>
  );

  const megaPanel = (id: string) => {
    if (id === "services") {
      return (
        <div className="grid grid-cols-[1fr_250px] gap-7 2xl:grid-cols-[1fr_280px]">
          {/* The client's service list: three columns, each with its heading, in the same order */}
          <div className="grid grid-cols-3 gap-x-7">
            {services.map((g) => (
              <div key={g.id}>
                <Link
                  href={`/${lang}/services#${g.id}`}
                  onClick={closeMega}
                  className="flex min-h-[3.4em] items-end border-b border-charcoal/10 pb-3 text-[11px] font-semibold uppercase leading-snug tracking-[0.16em] text-bronze underline-offset-4 hover:underline rtl:text-[13.5px] rtl:tracking-normal"
                >
                  {g.title}
                </Link>
                <ul className="mt-2">
                  {g.items.map((s) => (
                    <ServiceLink key={s.slug} href={entryHref(lang, g, s)} slug={s.slug} title={s.title} onClick={closeMega} />
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="flex flex-col rounded-[24px] bg-charcoal p-6 text-ivory">
            <p className="text-[18px] font-semibold leading-snug">{nav.servicesHelp.title}</p>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ivory/70">{nav.servicesHelp.text}</p>
            <div className="mt-auto flex flex-col items-start gap-3 pt-5">
              <PillLink href={`/${lang}/services#assessment`} onClick={closeMega} size="sm">
                {nav.servicesHelp.cta}
              </PillLink>
              <a href="#contact" data-book onClick={closeMega} className="text-[12.5px] font-semibold text-gold underline-offset-4 hover:underline">
                {nav.book}
              </a>
            </div>
          </div>
        </div>
      );
    }

    if (id === "contact") {
      const icons = [Phone, Mail, MapPin];
      return (
        <div className="grid grid-cols-[1fr_290px] gap-8">
          <div className="grid grid-cols-4 gap-4">
            {contactLinks.map((c, i) => {
              const Icon = icons[i];
              return (
                <a key={c.label} href={c.href} className="group rounded-[20px] bg-white/60 p-5 transition-colors duration-300 hover:bg-bronze hover:text-ivory">
                  <Icon className="size-5 text-bronze transition-colors group-hover:text-ivory" strokeWidth={1.5} aria-hidden />
                  <span className="mt-6 block text-[15px] font-semibold">{c.label}</span>
                  <span className="mt-1 block break-words text-[13px] text-muted transition-colors group-hover:text-ivory/80" dir="ltr">
                    {c.hint}
                  </span>
                </a>
              );
            })}
            <a
              href={whatsappLink(dict.consult.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-[20px] bg-white/60 p-5 transition-colors duration-300 hover:bg-bronze hover:text-ivory"
            >
              <WhatsAppIcon className="size-5 text-bronze transition-colors group-hover:text-ivory" />
              <span className="mt-6 block text-[15px] font-semibold">{nav.contactLabels.whatsapp}</span>
              <span className="mt-1 block text-[13px] text-muted transition-colors group-hover:text-ivory/80" dir="ltr">
                {SITE.phoneDisplay}
              </span>
            </a>
          </div>
          {featureCard}
        </div>
      );
    }

    const m = nav.mega[id as MegaKey];
    return (
      <div className="grid grid-cols-[260px_1fr_290px] gap-8">
        <div>
          <p className="text-[22px] font-semibold uppercase leading-tight tracking-[-0.01em]">{m.title}</p>
          <p className="mt-3 text-[14px] leading-relaxed text-muted">{m.text}</p>
          {id !== "home" ? (
            <Link
              href={pageHref(id)}
              onClick={closeMega}
              className="mt-5 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-bronze underline-offset-4 hover:underline rtl:text-[13px] rtl:tracking-normal"
            >
              {m.title}
              <ArrowUpRight className="size-3.5 rtl:-scale-x-100" strokeWidth={2} aria-hidden />
            </Link>
          ) : null}
        </div>
        <ul className="grid grid-cols-2 content-start gap-2">
          {m.links.map((l) => (
            <li key={l.label}>
              <MenuLink
                href={l.href}
                lang={lang}
                onClick={closeMega}
                className="group flex items-start justify-between gap-3 rounded-[18px] p-4 transition-colors duration-300 hover:bg-white/80"
              >
                <span>
                  <span className="block text-[15px] font-semibold transition-colors group-hover:text-bronze">{l.label}</span>
                  <span className="mt-0.5 block text-[13px] text-muted">{l.hint}</span>
                </span>
                <ArrowUpRight className="mt-0.5 size-4 shrink-0 text-bronze opacity-0 transition-opacity group-hover:opacity-100 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
              </MenuLink>
            </li>
          ))}
        </ul>
        {featureCard}
      </div>
    );
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      {/* dim the page behind an open mega menu */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 -z-10 hidden bg-charcoal/20 backdrop-blur-[3px] transition-opacity duration-300 xl:block ${mega ? "opacity-100" : "opacity-0"}`}
      />

      <div
        className={`mx-auto flex max-w-[1440px] items-center justify-between gap-4 rounded-full py-2 ps-4 pe-2 transition-[background-color,box-shadow,backdrop-filter] duration-500 ease-lux sm:ps-5 ${
          scrolled || mega
            ? "bg-ivory/75 shadow-[0_10px_40px_-18px_rgb(30_30_30/0.28),inset_0_0_0_1px_rgb(255_255_255/0.7)] backdrop-blur-xl backdrop-saturate-150"
            : "bg-transparent"
        }`}
      >
        <Link href={`/${lang}`} aria-label={dict.a11y.home} className="shrink-0 rounded-full">
          <Logo size={42} className="max-sm:[&>svg]:!h-[38px]" />
        </Link>

        <nav aria-label="Primary" className="hidden xl:block">
          <ul className="flex items-center gap-1.5">
            {nav.items.map((item) => {
              const isActive = active === item.id;
              const isOpen = mega === item.id;
              return (
                <li key={item.id} onMouseEnter={() => showMega(item.id)} onMouseLeave={hideMegaSoon}>
                  <span
                    className={`flex items-center rounded-full border transition-colors duration-300 ${
                      isActive
                        ? "border-charcoal bg-charcoal text-ivory"
                        : isOpen
                          ? "border-bronze/40 bg-white text-charcoal"
                          : "border-charcoal/10 bg-white/35 text-charcoal hover:border-bronze/40 hover:bg-white/80"
                    }`}
                  >
                    <Link
                      href={pageHref(item.id)}
                      onClick={closeMega}
                      aria-current={isActive ? (section ? "page" : "true") : undefined}
                      className="block whitespace-nowrap rounded-full py-2 pe-0.5 ps-4 text-[11px] font-semibold uppercase tracking-[0.16em] rtl:text-[13px] rtl:tracking-normal"
                    >
                      {item.label}
                    </Link>
                    <button
                      type="button"
                      onClick={() => (isOpen ? closeMega() : showMega(item.id))}
                      aria-expanded={isOpen}
                      aria-controls="mega-panel"
                      aria-label={`${nav.showSubmenu} ${item.label}`}
                      className="grid h-8 w-7 place-items-center rounded-full"
                    >
                      <ChevronDown className={`size-3 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} strokeWidth={2.2} aria-hidden />
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          {multilingual && other ? (
            // Full page load on purpose: direction, fonts and scroll animations are rebuilt for the other language.
            <a
              href={swapLocale(pathname, other)}
              hrefLang={other}
              lang={other}
              aria-label={`${nav.switchTo} · ${nav.switchLabel}`}
              className="grid h-10 min-w-10 place-items-center rounded-full border border-charcoal/15 bg-white/40 px-3 text-[12.5px] font-semibold text-charcoal transition-colors hover:border-bronze hover:text-bronze"
            >
              {nav.switchTo}
            </a>
          ) : null}
          <span className="hidden sm:block">
            <Magnetic strength={0.25}>
              <PillLink href="#contact" data-book size="sm" className="rtl:text-[13px]">
                {nav.book}
              </PillLink>
            </Magnetic>
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={dict.a11y.openMenu}
            className="grid size-10 place-items-center rounded-full bg-charcoal text-ivory xl:hidden"
          >
            <Menu className="size-4.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Desktop mega menu */}
      <div
        id="mega-panel"
        inert={!mega}
        onMouseEnter={() => window.clearTimeout(closeTimer.current)}
        onMouseLeave={hideMegaSoon}
        className={`absolute inset-x-3 top-full hidden pt-2 transition-[opacity,transform,visibility] duration-300 ease-lux sm:inset-x-5 xl:block ${
          mega ? "visible translate-y-0 opacity-100" : "invisible -translate-y-2 opacity-0"
        }`}
      >
        <div className="mx-auto max-w-[1440px] rounded-[32px] bg-ivory/95 p-7 text-charcoal shadow-[0_40px_90px_-40px_rgb(30_30_30/0.5),inset_0_0_0_1px_rgb(255_255_255/0.8)] backdrop-blur-xl">
          {mega ? megaPanel(mega) : null}
        </div>
      </div>

      {/* Mobile / tablet menu */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label={nav.menu}
        data-open={open}
        inert={!open}
        className="fixed inset-0 z-[60] flex flex-col bg-charcoal px-6 pb-8 pt-5 text-ivory transition-[clip-path] duration-700 ease-in-out-lux [clip-path:circle(0%_at_calc(100%-2.75rem)_2.75rem)] data-[open=true]:[clip-path:circle(150%_at_calc(100%-2.75rem)_2.75rem)] rtl:[clip-path:circle(0%_at_2.75rem_2.75rem)] rtl:data-[open=true]:[clip-path:circle(150%_at_2.75rem_2.75rem)] xl:hidden"
      >
        <div className="flex items-center justify-between">
          <Logo tone="light" size={40} />
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label={dict.a11y.closeMenu}
            className="grid size-11 place-items-center rounded-full border border-white/20"
          >
            <X className="size-5" strokeWidth={1.6} />
          </button>
        </div>

        <ul data-lenis-prevent className="mt-6 flex-1 overflow-y-auto overscroll-contain">
          {nav.items.map((item) => {
            const expanded = accordion === item.id;
            return (
              <li key={item.id} className="border-b border-white/10">
                <div className="flex items-center justify-between gap-4">
                  <Link
                    href={pageHref(item.id)}
                    onClick={() => setOpen(false)}
                    aria-current={active === item.id && section ? "page" : undefined}
                    className={`flex-1 py-4 text-[clamp(1.35rem,5.6vw,2rem)] font-semibold uppercase leading-none tracking-tight ${active === item.id ? "text-gold" : ""}`}
                  >
                    {item.label}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setAccordion(expanded ? null : item.id)}
                    aria-expanded={expanded}
                    aria-label={`${nav.showSubmenu} ${item.label}`}
                    className="grid size-11 shrink-0 place-items-center rounded-full border border-white/15"
                  >
                    <Plus className={`size-5 text-gold transition-transform duration-300 ${expanded ? "rotate-45" : ""}`} strokeWidth={1.6} aria-hidden />
                  </button>
                </div>
                <div className={`grid transition-[grid-template-rows] duration-500 ease-lux ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                  <div className="min-h-0 overflow-hidden" inert={!expanded}>
                    {item.id === "services" ? (
                      <div className="space-y-5 pb-5">
                        {services.map((g) => (
                          <div key={g.id}>
                            <p className="pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold rtl:text-[13px] rtl:tracking-normal">{g.title}</p>
                            <ul>
                              {g.items.map((s) => (
                                <li key={s.slug}>
                                  <Link href={entryHref(lang, g, s)} onClick={() => setOpen(false)} className="block py-1.5 text-[15px] leading-snug text-ivory/80">
                                    {s.title}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    ) : (
                    <ul className="pb-4">
                      {linksFor(item.id).map((l) => (
                        <li key={l.label}>
                          <MenuLink href={l.href} lang={lang} onClick={() => setOpen(false)} className="flex items-baseline justify-between gap-4 py-2 text-[15px] text-ivory/80">
                            <span>{l.label}</span>
                            {l.hint ? (
                              <span className="truncate text-[12px] text-ivory/45" dir="auto">
                                {l.hint}
                              </span>
                            ) : null}
                          </MenuLink>
                        </li>
                      ))}
                    </ul>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <PillLink href="#contact" data-book onClick={() => setOpen(false)} size="md">
            {nav.book}
          </PillLink>
          <PillLink href={`/${lang}/services#assessment`} onClick={() => setOpen(false)} size="md" variant="light" arrow={false}>
            {dict.hero.assess}
          </PillLink>
        </div>
      </div>
    </header>
  );
}

function ServiceLink({ href, slug, title, onClick }: { href: string; slug: string; title: string; onClick: () => void }) {
  const Icon = practiceIcons[slug];
  return (
    <li>
      <Link
        href={href}
        onClick={onClick}
        className="group -mx-2 flex items-start gap-2.5 rounded-xl px-2 py-[7px] text-[13.5px] font-medium leading-snug transition-colors duration-200 hover:bg-white/80 hover:text-bronze rtl:text-[14px]"
      >
        {Icon ? <Icon className="mt-[2px] size-4 shrink-0 text-bronze" strokeWidth={1.5} aria-hidden /> : null}
        <span>{title}</span>
      </Link>
    </li>
  );
}

/**
 * Menu link from the dictionary. Paths ("/the-firm#chairman") become localized client-side links;
 * "#book" opens the appointment drawer (see BookingDrawer); tel:, mailto: and maps stay plain anchors.
 */
function MenuLink({ href, lang, ...rest }: { href: string; lang: Locale } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  if (href === "#book") return <a href="#contact" data-book="" {...rest} />;
  if (href.startsWith("/")) return <Link href={localize(lang, href)} {...rest} />;
  return <a href={href} {...rest} />;
}
