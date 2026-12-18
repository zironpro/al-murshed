import type { AnchorHTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export function Eyebrow({ children, tone = "light", className = "" }: { children: ReactNode; tone?: "light" | "dark"; className?: string }) {
  const toneCls =
    tone === "dark"
      ? "border-white/15 bg-white/5 text-gold"
      : "border-charcoal/10 bg-white/55 text-bronze";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] ${toneCls} ${className}`}
    >
      <span className={`size-1.5 rounded-full ${tone === "dark" ? "bg-gold" : "bg-bronze"}`} />
      {children}
    </span>
  );
}

type PillLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: "bronze" | "ghost" | "light";
  size?: "sm" | "md" | "lg";
  arrow?: "right" | "up" | false;
};

const variants = {
  bronze: "bg-bronze text-ivory hover:bg-bronze-hover shadow-[0_10px_30px_-12px_rgb(140_98_30/0.55)]",
  ghost: "border border-charcoal/15 bg-white/40 text-charcoal hover:border-bronze hover:text-bronze",
  light: "border border-white/20 bg-white/5 text-ivory hover:border-gold hover:text-gold",
};
const sizes = {
  sm: "h-10 px-5 text-[11.5px] gap-2",
  md: "h-12 px-6 text-[12.5px] gap-3",
  lg: "h-14 ps-7 pe-2 text-[13px] gap-4",
};

/** Rounded pill CTA with an arrow that nudges on hover (mirrors in RTL). */
export function PillLink({ variant = "bronze", size = "md", arrow = "right", className = "", children, href = "#", ...rest }: PillLinkProps) {
  const Icon = arrow === "up" ? ArrowUpRight : ArrowRight;
  // Internal pages ("/en/…") use client-side navigation; anchors, tel: and external links stay plain.
  const Anchor = href.startsWith("/") ? Link : "a";
  return (
    <Anchor
      {...rest}
      href={href}
      className={`group inline-flex shrink-0 items-center justify-center rounded-full font-semibold uppercase tracking-[0.14em] transition-[background-color,border-color,color,transform] duration-300 ease-lux active:scale-[0.98] ${variants[variant]} ${sizes[size]} ${className}`}
    >
      <span>{children}</span>
      {arrow ? (
        size === "lg" ? (
          <span className="grid size-10 place-items-center rounded-full bg-ivory/12 transition-transform duration-500 ease-lux group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
            <Icon className="size-4 rtl:-scale-x-100" strokeWidth={1.8} aria-hidden />
          </span>
        ) : (
          <Icon
            className="size-4 transition-transform duration-500 ease-lux group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
            strokeWidth={1.8}
            aria-hidden
          />
        )
      ) : null}
    </Anchor>
  );
}

export function SectionShell({ id, children, className = "" }: { id?: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} className={`relative px-5 sm:px-8 lg:px-12 ${className}`}>
      <div className="mx-auto max-w-[1440px]">{children}</div>
    </section>
  );
}
