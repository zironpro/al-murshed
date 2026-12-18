import { Fragment, type CSSProperties, type ElementType } from "react";

type Props = {
  lines: string[][];
  id?: string;
  as?: ElementType;
  className?: string;
  /** "hero" = CSS load animation; "scroll" = revealed by ScrollReveals; false = static. */
  reveal?: "hero" | "scroll" | false;
  /** Accent word colouring: bronze on light sections, gold on dark ones. */
  tone?: "dark" | "light";
  lineClassName?: string;
};

/**
 * Uppercase display heading. A word wrapped in *asterisks* is set in the logo colour.
 */
export default function DisplayHeading({
  lines,
  id,
  as: Tag = "h2",
  className = "",
  reveal = "scroll",
  tone = "dark",
  lineClassName = "",
}: Props) {
  const wordAttr = reveal === "hero" ? { "data-hero-word": "" } : reveal === "scroll" ? { "data-word": "" } : {};
  let index = 0;

  return (
    <Tag id={id} className={className} {...(reveal === "scroll" ? { "data-reveal": "words" } : {})}>
      {lines.map((line, i) => (
        <span key={i} className={`block ${lineClassName}`}>
          {line.map((raw, j) => {
            const accent = raw.length > 2 && raw.startsWith("*") && raw.endsWith("*");
            const word = accent ? raw.slice(1, -1) : raw;
            const content = accent ? (
              <span className={`accent-word ${tone === "light" ? "accent-word--light" : ""}`}>{word}</span>
            ) : (
              word
            );
            const i2 = index++;
            return (
              <Fragment key={j}>
                {reveal ? (
                  // Mask for the slide-up. Arabic letters reach well above and below the line (hamza, shadda,
                  // the dots of ي and ج), so in RTL the mask clips only at the bottom, below the descenders.
                  <span className="-my-[0.14em] inline-block overflow-hidden px-[0.04em] py-[0.14em] align-top rtl:-mb-[0.59em] rtl:overflow-visible rtl:pb-[0.59em] rtl:[clip-path:inset(-0.8em_-0.4em_0_-0.4em)]">
                    <span
                      {...wordAttr}
                      style={reveal === "hero" ? ({ "--i": i2 } as CSSProperties) : undefined}
                      className="inline-block will-change-transform"
                    >
                      {content}
                    </span>
                  </span>
                ) : (
                  <span className="inline-block">{content}</span>
                )}
                {j < line.length - 1 ? " " : null}
              </Fragment>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
