export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" aria-label="Kiswah Tours and Travels">
      <svg width="38" height="38" viewBox="0 0 40 40" aria-hidden>
        <rect width="40" height="40" rx="11" fill={light ? "#fff" : "#0756B8"} />
        <path d="M13 11v18M13 21l10-10M16.5 19l8 10" stroke={light ? "#0756B8" : "#fff"} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M27 9.5l3.5 1.2-1.2 3.5z" fill={light ? "#2878D0" : "#9CC7FF"} />
      </svg>
      <span className="leading-none">
        <span className={`block font-display text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-navy"}`}>Kiswah</span>
        <span className={`block text-[10px] font-semibold uppercase tracking-[0.2em] ${light ? "text-sky" : "text-muted"}`}>Tours &amp; Travels</span>
      </span>
    </span>
  );
}
