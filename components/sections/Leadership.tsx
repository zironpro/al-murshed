import Image from "next/image";
import DisplayHeading from "@/components/ui/DisplayHeading";
import { Eyebrow, SectionShell } from "@/components/ui/primitives";
import { FEATURED, TEAM, studioPhoto } from "@/lib/team";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

/** The Firm page: the management team and senior counsel in full studio portraits. */
export default function Leadership({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const l = dict.lawyers;
  const people = FEATURED.map((slug) => TEAM.find((m) => m.slug === slug)!);

  return (
    <SectionShell id="leadership" className="pb-8 pt-6 lg:pb-12 lg:pt-4">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{l.senior.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={l.senior.title}
            className="mt-6 text-[clamp(2.4rem,5vw,5rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end lg:text-end">
          {l.senior.intro}
        </p>
      </div>

      <ul data-reveal="stagger" className="mt-14 grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:mt-20 lg:grid-cols-4">
        {people.map((p) => (
          <li key={p.slug} data-reveal-item className="group">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#4b4646] shadow-[0_34px_60px_-38px_rgb(26_26_26/0.7)] sm:rounded-[32px]">
              <Image
                src={studioPhoto(p.slug)}
                alt={`${l.photoAlt} ${p.name[lang]}`}
                fill
                sizes="(min-width: 1024px) 23vw, 46vw"
                className="object-cover transition-[scale] duration-1000 ease-lux group-hover:scale-[1.04]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-8 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-gold to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100"
              />
            </div>
            <p className="mt-5 px-1 text-[clamp(1.02rem,1.4vw,1.3rem)] font-semibold leading-snug tracking-[-0.01em]">{p.name[lang]}</p>
            <p className="mt-1.5 px-1 text-[13.5px] font-medium leading-snug text-bronze">{p.title[lang]}</p>
          </li>
        ))}
      </ul>
    </SectionShell>
  );
}
