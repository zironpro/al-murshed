import Image from "next/image";
import { memberPhoto } from "@/lib/team";

/** Round team portrait in a gold ring, as in the firm's company profile. Zooms gently on group hover. */
export default function Portrait({ slug, alt, sizes, className = "" }: { slug: string; alt: string; sizes: string; className?: string }) {
  return (
    <span
      className={`relative block aspect-square rounded-full bg-[linear-gradient(145deg,#ecd9ae,#8c621e_42%,#e6cf9b_72%,#8c621e)] p-[3px] shadow-[0_22px_40px_-24px_rgb(140_98_30/0.75)] ${className}`}
    >
      <span className="relative block size-full overflow-hidden rounded-full bg-[#463b3b] ring-[3px] ring-ivory">
        <Image src={memberPhoto(slug)} alt={alt} fill sizes={sizes} className="object-cover transition-[scale] duration-700 ease-lux group-hover:scale-[1.06]" />
      </span>
    </span>
  );
}
