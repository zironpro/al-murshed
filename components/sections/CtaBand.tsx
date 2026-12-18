import { Phone } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, PillLink } from "@/components/ui/primitives";
import { WhatsAppIcon } from "@/components/ui/icons";
import { LogoMark } from "@/components/ui/Logo";
import { SITE, whatsappLink } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { PageContent } from "@/i18n/content/en";

/** Closing call-to-action used at the foot of inner pages. */
export default function CtaBand({ dict, content, service }: { dict: Dictionary; content: PageContent; service?: string }) {
  const c = content.common;
  return (
    <section aria-labelledby="cta-title" className="relative px-3 py-6 sm:px-5 lg:py-10">
      <div className="relative mx-auto max-w-[1520px] overflow-hidden rounded-[36px] bg-charcoal px-6 py-20 text-ivory sm:px-10 lg:rounded-[56px] lg:px-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -end-40 -top-56 size-[720px] rounded-full bg-[radial-gradient(closest-side,rgb(140_98_30/0.34),transparent)]"
        />
        <LogoMark className="pointer-events-none absolute -bottom-16 -start-10 h-[360px] w-auto text-gold opacity-[0.06]" />

        <div className="relative grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Eyebrow tone="dark">{c.cta.eyebrow}</Eyebrow>
            <DisplayHeading
              id="cta-title"
              lines={c.cta.title}
              tone="light"
              className="mt-6 text-[clamp(2.4rem,5vw,5rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.35]"
            />
          </div>
          <div data-reveal="fade" className="lg:col-span-5">
            <p className="max-w-md text-[17px] leading-relaxed text-ivory/65">{c.cta.text}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <PillLink href="#contact" data-book data-practice={service} size="lg">
                {c.book}
              </PillLink>
              <PillLink href={SITE.phoneHref} variant="light" arrow={false}>
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="size-4" strokeWidth={1.7} aria-hidden />
                  <span dir="ltr">{SITE.phoneDisplay}</span>
                </span>
              </PillLink>
              <PillLink
                href={whatsappLink(dict.consult.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                variant="light"
                arrow={false}
                aria-label={dict.a11y.whatsapp}
                className="w-12 px-0!"
              >
                <WhatsAppIcon className="size-[18px]" />
              </PillLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
