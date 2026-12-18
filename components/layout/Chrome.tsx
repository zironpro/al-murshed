import { LogoStacked } from "@/components/ui/Logo";
import { WhatsAppIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/site";
import Magnetic from "@/components/motion/Magnetic";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** Page-load intro. Pure CSS (see globals.css) so it finishes within 1.2s regardless of hydration. */
export function Intro() {
  return (
    <div className="intro" aria-hidden="true">
      <div className="intro__logo flex flex-col items-center gap-6">
        <LogoStacked className="w-[132px] sm:w-[156px]" />
        <span className="intro__line block h-px w-44 bg-bronze/60" />
      </div>
    </div>
  );
}

export function WhatsAppFab({ dict }: { dict: Dictionary }) {
  return (
    <div className="fixed bottom-5 end-5 z-40 sm:bottom-7 sm:end-7">
      <Magnetic strength={0.3}>
        <a
          href={whatsappLink(dict.consult.whatsappMessage)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={dict.a11y.whatsapp}
          className="group relative grid size-14 place-items-center rounded-full bg-bronze text-ivory shadow-[0_14px_34px_-12px_rgb(140_98_30/0.7)] transition-[background-color,transform] duration-300 ease-lux hover:scale-105 hover:bg-bronze-hover"
        >
          <span className="absolute inset-0 animate-ping rounded-full bg-bronze/30 [animation-duration:2.8s]" aria-hidden="true" />
          <WhatsAppIcon className="relative size-6" />
          <span
            className="pointer-events-none absolute end-full me-3 hidden whitespace-nowrap rounded-full bg-charcoal px-3.5 py-2 text-[12px] font-medium text-ivory opacity-0 transition-[opacity,transform] duration-300 ease-lux group-hover:opacity-100 sm:block ltr:translate-x-2 ltr:group-hover:translate-x-0 rtl:-translate-x-2 rtl:group-hover:translate-x-0"
            aria-hidden="true"
          >
            {dict.consult.whatsapp}
          </span>
        </a>
      </Magnetic>
    </div>
  );
}
