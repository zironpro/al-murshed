import type { Dictionary } from "@/i18n/dictionaries/en";

/**
 * <option>s for the service selects: one per service page, grouped like the service list.
 * A group that is a single page (the notary services) is one option, valued by its page slug.
 */
export default function ServiceOptions({ dict, className }: { dict: Dictionary; className?: string }) {
  return (
    <>
      {dict.practice.groups.map((g) =>
        g.page ? (
          <option key={g.id} value={g.page} className={className}>
            {g.title}
          </option>
        ) : (
          <optgroup key={g.id} label={g.title} className={className}>
            {g.items.map((s) => (
              <option key={s.slug} value={s.slug} className={className}>
                {s.title}
              </option>
            ))}
          </optgroup>
        ),
      )}
    </>
  );
}
