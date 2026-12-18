import DisplayHeading from "@/components/ui/DisplayHeading";
import Portrait from "@/components/ui/Portrait";
import { Eyebrow, PillLink, SectionShell } from "@/components/ui/primitives";
import { TEAM } from "@/lib/team";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

// A mix of faces for the "whole team" strip (slugs from lib/team.ts).
const STRIP = [
  "abdullah-al-busaeedi",
  "eman-ali-mohamed",
  "raad-alqudah",
  "alia-abdullah",
  "hany-abdelhamid-ali",
  "aya-osman",
  "khalid-atiq-almarri",
  "rihab-chroud",
  "omar-elabrashy",
  "masa-mardini",
];

/** Homepage: the leadership team, then a link to the full directory on The Firm page. */
export default function Lawyers({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const l = dict.lawyers;
  // The chairman has his own section just above.
  const leaders = TEAM.filter((m) => m.group === "leadership" && m.slug !== "fawaz-fawzi-shakra");
  const strip = STRIP.map((slug) => TEAM.find((m) => m.slug === slug)!);

  return (
    <SectionShell id="team" className="py-28 lg:py-36">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{l.eyebrow}</Eyebrow>
          <DisplayHeading
            lines={l.title}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end lg:text-end">
          {l.intro}
        </p>
      </div>

      <h3 className="mt-16 text-center text-[12px] font-semibold uppercase tracking-[0.24em] text-bronze rtl:text-[13px] rtl:tracking-normal lg:mt-20">
        {l.leadership}
      </h3>
      <ul data-reveal="stagger" className="mx-auto mt-10 grid max-w-[1100px] gap-14 sm:grid-cols-3 sm:gap-8">
        {leaders.map((p) => (
          <li key={p.slug} data-reveal-item className="group flex flex-col items-center text-center">
            <Portrait
              slug={p.slug}
              alt={`${l.photoAlt} ${p.name[lang]}`}
              sizes="(min-width: 640px) 240px, 64vw"
              className="w-[min(240px,64vw)] sm:w-full sm:max-w-[240px]"
            />
            <p className="mt-7 text-[clamp(1.15rem,1.5vw,1.35rem)] font-semibold tracking-[-0.01em]">{p.name[lang]}</p>
            <p className="mt-1.5 max-w-[17rem] text-[14px] font-medium leading-snug text-bronze">{p.title[lang]}</p>
          </li>
        ))}
      </ul>

      <div
        data-reveal="fade"
        className="mt-20 flex flex-col items-center gap-7 rounded-[32px] border border-charcoal/[0.07] bg-white/55 p-6 text-center sm:p-8 lg:flex-row lg:justify-between lg:text-start"
      >
        <div className="flex flex-col items-center gap-5 lg:flex-row">
          <ul className="flex -space-x-3" aria-hidden="true">
            {strip.map((p) => (
              <li key={p.slug} className="relative size-11 overflow-hidden rounded-full bg-[#463b3b] ring-[3px] ring-ivory sm:size-12">
                <Portrait slug={p.slug} alt="" sizes="48px" className="!p-0 !shadow-none" />
              </li>
            ))}
          </ul>
          <p className="text-[15px] leading-snug text-muted">
            <span className="text-[26px] font-bold tracking-[-0.02em] text-charcoal" dir="ltr">
              {TEAM.length}
            </span>{" "}
            {l.teamCount}
            <span className="block">{l.teamText}</span>
          </p>
        </div>
        <PillLink href={`/${lang}/the-firm#team`}>{l.cta}</PillLink>
      </div>
    </SectionShell>
  );
}
