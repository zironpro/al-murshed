import type { CSSProperties } from "react";
import logo from "@/lib/logo-meta.json";

/**
 * Al Murshed logo, traced to vector from the client's artwork.
 * The three parts (emblem, Arabic wordmark, English wordmark) live in one cached,
 * content-hashed SVG sprite (public/brand/logo-sprite.<hash>.svg, built by
 * `npm run brand-assets`) and are referenced with <use>, so the path data is
 * downloaded once and every instance can be recoloured with currentColor.
 */
type Part = "mark" | "ar" | "en";
const PARTS: Part[] = ["mark", "ar", "en"];
const ref = (part: Part) => `${logo.sprite}#am-${part}`;

function Piece({
  part,
  className = "",
  style,
  outline = false,
}: {
  part: Part;
  className?: string;
  style?: CSSProperties;
  outline?: boolean;
}) {
  const [x, y, w, h] = logo[part].box;
  return (
    <svg
      viewBox={`${x} ${y} ${w} ${h}`}
      fill={outline ? "none" : "currentColor"}
      stroke={outline ? "currentColor" : undefined}
      strokeWidth={outline ? 1.4 : undefined}
      aria-hidden="true"
      focusable="false"
      className={className}
      style={{ aspectRatio: `${w} / ${h}`, ...style }}
    >
      <use href={ref(part)} />
    </svg>
  );
}

/** Emblem only: scales, pen nib and book. */
export function LogoMark({ className = "h-10 w-auto" }: { className?: string }) {
  return <Piece part="mark" className={className} />;
}

/** One wordmark (for oversized decorative use, e.g. the footer). */
export function LogoWord({ lang, className = "", outline = false }: { lang: "ar" | "en"; className?: string; outline?: boolean }) {
  return <Piece part={lang} className={className} outline={outline} />;
}

/**
 * Horizontal lockup for the header / menus: emblem + stacked Arabic and English wordmarks.
 * size = emblem height in px.
 */
export default function Logo({
  tone = "dark",
  size = 44,
  className = "",
}: {
  tone?: "dark" | "light";
  size?: number;
  className?: string;
}) {
  const markColor = tone === "light" ? "text-gold" : "text-brand";
  const wordColor = tone === "light" ? "text-ivory" : "text-brand";
  const wordWidth = Math.round(size * 2.05);
  return (
    <span className={`inline-flex items-center ${className}`} style={{ gap: Math.round(size * 0.24) }}>
      <Piece part="mark" className={`w-auto shrink-0 ${markColor}`} style={{ height: size }} />
      <span className="flex flex-col items-center" style={{ width: wordWidth, gap: Math.max(2, Math.round(size * 0.07)) }}>
        <Piece part="ar" className={`h-auto w-full ${wordColor}`} />
        <Piece part="en" className={`h-auto w-[97%] ${wordColor}`} />
      </span>
    </span>
  );
}

/** Full stacked logo exactly as supplied (emblem over Arabic over English). */
export function LogoStacked({ className = "w-40", label }: { className?: string; label?: string }) {
  const boxes = PARTS.map((p) => logo[p].box);
  const x0 = Math.min(...boxes.map((b) => b[0]));
  const y0 = Math.min(...boxes.map((b) => b[1]));
  const x1 = Math.max(...boxes.map((b) => b[0] + b[2]));
  const y1 = Math.max(...boxes.map((b) => b[1] + b[3]));
  return (
    <svg
      viewBox={`${x0} ${y0} ${x1 - x0} ${y1 - y0}`}
      fill="currentColor"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      className={`h-auto text-brand ${className}`}
      style={{ aspectRatio: `${x1 - x0} / ${y1 - y0}` }}
    >
      {PARTS.map((p) => (
        <use key={p} href={ref(p)} />
      ))}
    </svg>
  );
}
