import { Mail, MapPin, Phone } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, PillLink } from "@/components/ui/primitives";
import { WhatsAppIcon } from "@/components/ui/icons";
import ConsultForm from "./ConsultForm";
import { SITE, whatsappLink } from "@/lib/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

export default function Consultation({ dict }: { dict: Dictionary }) {
  const { consult } = dict;
  const item = "flex items-start gap-3 text-ivory/80 transition-colors hover:text-gold";

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative px-3 py-6 sm:px-5 lg:py-10">
      <div className="relative mx-auto max-w-[1520px] overflow-hidden rounded-[36px] bg-charcoal px-6 py-20 text-ivory sm:px-10 lg:rounded-[56px] lg:px-16 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -start-48 -top-48 size-[680px] rounded-full bg-[radial-gradient(closest-side,rgb(140_98_30/0.32),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-72 -end-40 size-[760px] rounded-full bg-[radial-gradient(closest-side,rgb(140_98_30/0.28),transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.05] [background-image:linear-gradient(rgb(255_255_255)_1px,transparent_1px),linear-gradient(90deg,rgb(255_255_255)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        />

        <div className="relative grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <Eyebrow tone="dark">{consult.eyebrow}</Eyebrow>
            <DisplayHeading
              id="contact-title"
              lines={consult.title}
              tone="light"
              className="mt-6 text-[clamp(2.3rem,4.4vw,4.4rem)] font-bold uppercase leading-[1.02] tracking-[-0.03em] rtl:leading-[1.35]"
            />
            <p data-reveal="fade" className="mt-6 max-w-md text-[17px] leading-relaxed text-ivory/65">
              {consult.text}
            </p>

            <div data-reveal="fade" className="mt-12 border-t border-white/10 pt-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">{consult.direct}</p>
              <ul className="mt-6 space-y-4 text-[15px]">
                <li>
                  <a href={SITE.phoneHref} className={item}>
                    <Phone className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.6} aria-hidden />
                    <span dir="ltr">{SITE.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a href={`mailto:${SITE.email}`} className={item}>
                    <Mail className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.6} aria-hidden />
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <a href={SITE.mapUrl} target="_blank" rel="noopener noreferrer" className={item}>
                    <MapPin className="mt-0.5 size-4 shrink-0 text-gold" strokeWidth={1.6} aria-hidden />
                    <span>
                      {dict.footer.address[0]}, {dict.footer.address[1]}
                    </span>
                  </a>
                </li>
              </ul>
              <PillLink href="#contact" data-book className="mt-9 me-3">
                {consult.bookCta}
              </PillLink>
              <PillLink
                href={whatsappLink(consult.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                variant="light"
                arrow={false}
                className="mt-9"
              >
                <span className="inline-flex items-center gap-2.5">
                  <WhatsAppIcon className="size-[18px]" />
                  {consult.whatsapp}
                </span>
              </PillLink>
            </div>
          </div>

          <div data-reveal="fade" className="lg:col-span-7">
            <ConsultForm dict={dict} />
          </div>
        </div>
      </div>
    </section>
  );
}
