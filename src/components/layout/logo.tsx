import Image from "next/image";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Kiswah Tours and Travels">
      <Image src="/brand/logo-emblem.png" alt="" width={46} height={48} priority className="h-12 w-auto" aria-hidden />
      <span className="leading-none">
        <span className={`block font-display text-xl font-extrabold uppercase tracking-wide ${light ? "text-[#E9C46A]" : "text-[#A8770F]"}`}>Kiswah</span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${light ? "text-sky" : "text-navy"}`}>Tours &amp; Travels</span>
      </span>
    </span>
  );
}
