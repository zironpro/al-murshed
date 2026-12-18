import Image from "next/image";
import { IMAGES } from "@/lib/site";

/**
 * The photo under a service group's title (homepage Services section and the /services page), so the
 * column beside the list isn't empty. Decorative: the group text carries the meaning. On desktop its
 * height follows the screen, so the pinned title + photo block stays fully in view.
 */
export default function ServiceGroupPhoto({ id, index }: { id: string; index: number }) {
  const src = IMAGES.serviceGroups[id];
  if (!src) return null;
  return (
    <div className="relative mt-8 aspect-[16/10] overflow-hidden rounded-[28px] bg-mist shadow-[0_34px_60px_-42px_rgb(26_26_26/0.65)] lg:mt-10 lg:aspect-auto lg:h-[clamp(15rem,calc(100svh-28.5rem),34rem)]">
      <Image src={src} alt="" fill sizes="(min-width: 1024px) 30vw, 92vw" className="object-cover" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-charcoal/60 via-charcoal/5 to-transparent" />
      <span
        aria-hidden="true"
        dir="ltr"
        className="absolute bottom-5 start-6 text-[clamp(2.6rem,4vw,3.6rem)] font-bold leading-none tracking-[-0.04em] text-ivory/90"
      >
        {String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
}
