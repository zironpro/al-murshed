"use client";

import { useState, type CSSProperties } from "react";
import DisplayHeading from "@/components/ui/DisplayHeading";
import Portrait from "@/components/ui/Portrait";
import { Eyebrow, SectionShell } from "@/components/ui/primitives";
import { FEATURED, TEAM, TEAM_GROUPS, type TeamGroup } from "@/lib/team";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/en";

// The leadership already has its own sections higher up The Firm page (Chairman, Leadership),
// so the directory lists the other departments only, without anyone already shown in Leadership
// (e.g. Kamel Nemer) (client's request).
const DIRECTORY_GROUPS = TEAM_GROUPS.filter((g) => g.id !== "leadership");
const MEMBERS = TEAM.filter((m) => DIRECTORY_GROUPS.some((g) => g.id === m.group) && !FEATURED.includes(m.slug));

/** The Firm page: the advocates and legal consultants, grouped by department, with department filters. */
export default function TeamDirectory({ dict, lang }: { dict: Dictionary; lang: Locale }) {
  const l = dict.lawyers;
  const [active, setActive] = useState<"all" | TeamGroup>("all");
  const groups = DIRECTORY_GROUPS.filter((g) => active === "all" || g.id === active);
  const count = (id: "all" | TeamGroup) => (id === "all" ? MEMBERS.length : MEMBERS.filter((m) => m.group === id).length);
  const chips: { id: "all" | TeamGroup; label: string }[] = [
    { id: "all", label: l.all },
    ...DIRECTORY_GROUPS.map((g) => ({ id: g.id, label: g.label[lang] })),
  ];

  return (
    <SectionShell id="team" className="py-24 lg:py-32">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <Eyebrow>{l.directoryEyebrow}</Eyebrow>
          <DisplayHeading
            lines={l.directoryTitle}
            className="mt-6 text-[clamp(2.4rem,5.4vw,5.4rem)] font-bold uppercase leading-[1] tracking-[-0.03em] rtl:leading-[1.3]"
          />
        </div>
        <p data-reveal="fade" className="max-w-md text-[17px] leading-relaxed text-muted lg:col-span-5 lg:justify-self-end lg:text-end">
          {l.intro}
        </p>
      </div>

      <div role="group" aria-label={l.filterLabel} className="mt-12 flex flex-wrap gap-2 lg:mt-16">
        {chips.map((c) => {
          const on = active === c.id;
          return (
            <button
              key={c.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(c.id)}
              className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors duration-300 rtl:text-[14px] rtl:tracking-normal ${
                on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/12 bg-white/50 text-charcoal hover:border-bronze hover:text-bronze"
              }`}
            >
              {c.label}
              <span className={`text-[11px] ${on ? "text-gold" : "text-muted"}`} dir="ltr">
                {count(c.id)}
              </span>
            </button>
          );
        })}
      </div>

      {groups.map((g) => {
        const people = MEMBERS.filter((m) => m.group === g.id);
        return (
          <section key={g.id} aria-labelledby={`team-${g.id}`} className="mt-14 lg:mt-20">
            <div className="flex items-baseline justify-between gap-4 border-b border-charcoal/10 pb-4">
              <h3 id={`team-${g.id}`} className="text-[12px] font-semibold uppercase tracking-[0.22em] text-bronze rtl:text-[14px] rtl:tracking-normal">
                {g.label[lang]}
              </h3>
              <span className="text-[12px] font-semibold tracking-[0.16em] text-muted" dir="ltr">
                {String(people.length).padStart(2, "0")}
              </span>
            </div>
            {/* Rows of 2–6 with an incomplete last row centred under the others */}
            <ul className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-11">
              {people.map((p, i) => (
                <li
                  key={p.slug}
                  style={{ animationDelay: `${Math.min(i, 12) * 45}ms` } as CSSProperties}
                  className="group flex w-[calc((100%-20px)/2)] flex-col items-center text-center motion-safe:animate-[hero-fade-up_0.8s_cubic-bezier(0.22,1,0.36,1)_both] sm:w-[calc((100%-40px)/3)] md:w-[calc((100%-60px)/4)] lg:w-[calc((100%-80px)/5)] xl:w-[calc((100%-100px)/6)]"
                >
                  <Portrait
                    slug={p.slug}
                    alt={`${l.photoAlt} ${p.name[lang]}`}
                    sizes="(min-width: 1280px) 172px, (min-width: 768px) 20vw, (min-width: 640px) 28vw, 44vw"
                    className="w-full max-w-[172px]"
                  />
                  <p className="mt-5 text-[15.5px] font-semibold leading-snug tracking-[-0.005em]">{p.name[lang]}</p>
                  <p className="mt-1 max-w-[14rem] text-[13px] leading-snug text-bronze">{p.title[lang]}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </SectionShell>
  );
}
