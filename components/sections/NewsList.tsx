"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type Article = { title: string; category: string; date: string; dateLabel: string; image: string; alt: string; type: string };
type Filter = { id: string; label: string };

/**
 * News Room grid with category chips. The active filter mirrors the URL hash
 * (/news-room#legal), so menu links can open a category directly.
 */
export default function NewsList({
  articles,
  filters,
  label,
  empty,
  soon,
}: {
  articles: Article[];
  filters: Filter[];
  label: string;
  empty: string;
  soon: string;
}) {
  const [active, setActive] = useState("all");

  useEffect(() => {
    const ids = filters.map((f) => f.id);
    const sync = (hash = window.location.hash) => {
      const id = hash.slice(1);
      setActive(ids.includes(id) ? id : "all");
    };
    sync();
    // Menu links to /news-room#… while already on this page.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="/news-room#"]');
      if (a) sync(new URL(a.href).hash);
    };
    const onHash = () => sync();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
    };
  }, [filters]);

  const choose = (id: string) => {
    setActive(id);
    history.replaceState(history.state, "", id === "all" ? window.location.pathname : `#${id}`);
  };

  const shown = active === "all" ? articles : articles.filter((a) => a.type === active);
  const count = (id: string) => (id === "all" ? articles.length : articles.filter((a) => a.type === id).length);

  return (
    <div>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {filters.map((f) => {
          const on = active === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={on}
              onClick={() => choose(f.id)}
              className={`inline-flex h-11 items-center gap-2 rounded-full border px-5 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors duration-300 rtl:text-[14px] rtl:tracking-normal ${
                on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/12 bg-white/50 text-charcoal hover:border-bronze hover:text-bronze"
              }`}
            >
              {f.label}
              <span className={`text-[11px] ${on ? "text-gold" : "text-muted"}`} dir="ltr">
                {count(f.id)}
              </span>
            </button>
          );
        })}
      </div>

      {shown.length ? (
        <ul className="mt-12 grid gap-x-6 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((item, i) => (
            <li key={item.title} className="animate-[hero-fade-up_0.7s_cubic-bezier(0.22,1,0.36,1)_both] motion-reduce:animate-none">
              <article className="group">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[28px] bg-mist">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    loading={i === 0 ? "eager" : "lazy"}
                    sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 92vw"
                    className="object-cover transition-[scale] duration-[1200ms] ease-lux group-hover:scale-[1.06]"
                  />
                  <span className="absolute start-4 top-4 rounded-full bg-ivory/90 px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-bronze backdrop-blur rtl:text-[12px] rtl:tracking-normal">
                    {item.category}
                  </span>
                </div>
                <time dateTime={item.date} className="mt-6 block text-[13px] text-muted">
                  {item.dateLabel}
                </time>
                <h2 className="mt-2 text-[20px] font-semibold leading-[1.35] tracking-[-0.01em] text-charcoal">{item.title}</h2>
                <p className="mt-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-bronze/80 rtl:text-[13px] rtl:tracking-normal">{soon}</p>
              </article>
            </li>
          ))}
        </ul>
      ) : (
        <p role="status" className="mt-12 rounded-[28px] border border-dashed border-charcoal/15 p-10 text-center text-[16px] text-muted">
          {empty}
        </p>
      )}
    </div>
  );
}
