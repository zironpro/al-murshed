import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="grid min-h-[80svh] place-items-center px-6 text-center">
      <div>
        <p className="text-[clamp(6rem,18vw,14rem)] font-extrabold leading-none tracking-[-0.05em] text-outline-bronze">404</p>
        <h1 className="mt-6 text-2xl font-semibold uppercase tracking-tight">Page not found · الصفحة غير موجودة</h1>
        <Link
          href="/en"
          className="mt-10 inline-flex h-12 items-center rounded-full bg-bronze px-6 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ivory hover:bg-bronze-hover"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
