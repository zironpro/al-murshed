import Image from "next/image";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, PillLink, SectionShell } from "@/components/ui/primitives";
import { IMAGES } from "@/lib/site";
import { intlLocale, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

export default function NewsRoom({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const { insights } = dict;
  const fmt = new Intl.DateTimeFormat(intlLocale[lang], { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dubai" });

  return (
    <SectionShell id="news-room" className="py-28 lg:py-36">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{insights.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={insights.title}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <div data-reveal="fade" className="flex flex-col items-start gap-6 lg:col-span-5 lg:items-end lg:text-end">
          <p className="max-w-md text-[17px] leading-relaxed text-muted">{insights.intro}</p>
          <PillLink href={`/${lang}/news-room`} variant="ghost" size="sm">
            {insights.viewAll}
          </PillLink>
        </div>
      </div>

      <ul data-reveal="stagger" className="mt-14 grid gap-x-6 gap-y-12 md:grid-cols-3 lg:mt-20">
        {insights.items.map((item, i) => (
          <li key={item.title} data-reveal-item>
            <article className="group">
              <div className="relative aspect-[3/2] overflow-hidden rounded-[28px] bg-mist">
                <Image
                  src={IMAGES.insights[i]}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 31vw, 92vw"
                  className="object-cover transition-[scale] duration-[1200ms] ease-lux group-hover:scale-[1.06]"
                />
                <span className="absolute start-4 top-4 rounded-full bg-ivory/90 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-bronze backdrop-blur rtl:text-[12px]">
                  {item.category}
                </span>
              </div>
              <time dateTime={item.date} className="mt-6 block text-[13px] text-muted">
                {fmt.format(new Date(`${item.date}T12:00:00+04:00`))}
              </time>
              <h3 className="mt-2 text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-charcoal">{item.title}</h3>
            </article>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
