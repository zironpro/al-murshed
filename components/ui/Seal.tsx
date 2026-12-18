/**
 * Rotating text seal for the hero (ISO 9001:2015, ICV, Est. 2004).
 * Text comes from hero.badges in the dictionaries.
 */
export default function Seal({
  id,
  top,
  bottom,
  center,
  label,
  className = "",
}: {
  id: string;
  top: string;
  bottom: string;
  center: string;
  /** Accessible text (the ring itself is decorative). */
  label?: string;
  className?: string;
}) {
  const ring = `${top}  •  ${bottom}  •  `;
  return (
    <div
      className={`relative grid aspect-square place-items-center rounded-full bg-ivory/80 shadow-[0_18px_40px_-20px_rgb(30_30_30/0.35),inset_0_0_0_1px_rgb(140_98_30/0.18)] backdrop-blur-sm ${className}`}
    >
      <svg viewBox="0 0 120 120" className="absolute inset-0 size-full animate-[spin_38s_linear_infinite] text-bronze" aria-hidden="true">
        <defs>
          <path id={`seal-${id}`} d="M60,60 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" />
        </defs>
        <text className="fill-current text-[8.6px] font-semibold uppercase" direction="ltr" style={{ letterSpacing: "0.18em", direction: "ltr" }}>
          <textPath href={`#seal-${id}`} textLength="268" lengthAdjust="spacing">
            {ring}
          </textPath>
        </text>
      </svg>
      <svg viewBox="0 0 120 120" className="absolute inset-0 size-full text-bronze" aria-hidden="true">
        <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.55" />
        <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="0.7" strokeDasharray="1.5 2.5" opacity="0.7" />
      </svg>
      <span className="relative text-[13px] font-bold tracking-[0.08em] text-bronze">{center}</span>
      <span className="sr-only">{label ?? `${top} ${bottom}`}</span>
    </div>
  );
}
