import Link from "next/link";
import { ArrowRight } from "lucide-react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, SectionShell } from "@/components/ui/primitives";
import { practiceIcons } from "@/components/ui/icons";
import ServiceGroupPhoto from "@/components/ui/ServiceGroupPhoto";
import type { Dictionary } from "@/i18n/dictionaries/en";
import type { Locale } from "@/i18n/config";
import { entryHref } from "@/lib/services";

export default function PracticeAreas({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const { practice } = dict;
  return (
    <SectionShell id="services" className="py-28 lg:py-40">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{practice.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={practice.title}
            className="mt-6 text-[clamp(2.4rem,5.6vw,5.6rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-lg text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end">
          {practice.intro}
        </p>
      </div>

      {practice.groups.map((group, gi) => (
        <div key={group.id} className="mt-20 grid gap-8 lg:mt-28 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-32" data-reveal="fade">
              <span className="text-[12px] font-semibold uppercase tracking-[0.22em] text-bronze rtl:tracking-normal">
                0{gi + 1} — {group.items.length} {practice.countLabel}
              </span>
              <h3 className="mt-4 text-[clamp(1.6rem,2.4vw,2.2rem)] font-semibold uppercase leading-[1.1] rtl:leading-[1.4] tracking-[-0.01em]">
                {group.title}
              </h3>
              <p className="mt-4 max-w-sm text-[15.5px] leading-relaxed text-muted">{group.desc}</p>
              <ServiceGroupPhoto id={group.id} index={gi} />
            </div>
          </div>

          <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
            {group.items.map((item) => {
              const Icon = practiceIcons[item.slug];
              return (
                <li key={item.slug} data-reveal-item>
                  <Link
                    id={`service-${item.slug}`}
                    href={entryHref(lang, group, item)}
                    data-spotlight
                    data-cursor={dict.cursor.view}
                    aria-label={`${item.title}: ${practice.cardCta}`}
                    className="group relative flex h-full min-h-[232px] flex-col rounded-[28px] border border-charcoal/[0.07] bg-white/55 p-7 shadow-[inset_0_1px_0_rgb(255_255_255/0.9)] transition-[translate,background-color,box-shadow,border-color] duration-500 ease-lux hover:-translate-y-1.5 hover:border-bronze hover:bg-bronze hover:shadow-[0_34px_60px_-30px_rgb(140_98_30/0.65)] focus-visible:rounded-[28px]"
                  >
                    <span className="grid size-12 place-items-center rounded-full border border-bronze/25 bg-ivory/60 text-bronze transition-colors duration-500 group-hover:border-ivory/30 group-hover:bg-ivory/10 group-hover:text-ivory">
                      {Icon ? <Icon className="size-5" strokeWidth={1.5} aria-hidden /> : null}
                    </span>
                    <span
                      aria-hidden="true"
                      className="absolute end-7 top-7 grid size-10 place-items-center rounded-full border border-charcoal/10 text-charcoal transition-[transform,background-color,color,border-color] duration-500 ease-lux group-hover:-rotate-45 group-hover:border-ivory group-hover:bg-ivory group-hover:text-bronze rtl:group-hover:rotate-45"
                    >
                      <ArrowRight className="size-4 rtl:-scale-x-100" strokeWidth={1.7} />
                    </span>
                    <h4 className="mt-auto pt-10 text-[19px] font-semibold leading-snug tracking-[-0.01em] text-charcoal transition-colors duration-500 group-hover:text-ivory">
                      {item.title}
                    </h4>
                    <p className="mt-2 text-[14.5px] leading-relaxed text-muted transition-colors duration-500 group-hover:text-ivory/75">
                      {item.line}
                    </p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </SectionShell>
  );
}
