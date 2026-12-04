"use client";
import { useEffect, useId, useRef, useState } from "react";
import { MapPin, Minus, Plane, Plus, Users } from "lucide-react";

type Loc = { code: string; name: string; sub: string; country: string };

export function Field({ label, error, children, className = "" }: { label: string; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="label">{label}</label>
      {children}
      {error && <p role="alert" className="mt-1 text-xs font-medium text-danger">{error}</p>}
    </div>
  );
}

/** Accessible autocomplete combobox backed by /api/locations. Free text is allowed for cities and stations. */
export function LocationInput({ kind, label, value, display, onChange, error, placeholder, className, id: idProp }: {
  kind: "airport" | "city" | "station"; label: string; value: string; display: string;
  onChange: (value: string, display: string) => void; error?: string; placeholder?: string; className?: string; id?: string;
}) {
  const uid = useId();
  const id = idProp ?? uid;
  const [text, setText] = useState(display);
  const [items, setItems] = useState<Loc[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => setText(display), [display]);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  function query(q: string) {
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      try {
        const r = await fetch(`/api/locations?kind=${kind}&q=${encodeURIComponent(q)}`);
        if (r.ok) { setItems((await r.json()).items); setOpen(true); setActive(-1); }
      } catch { /* offline: keep typing */ }
    }, 120);
  }

  function pickItem(l: Loc) {
    const d = kind === "airport" ? `${l.sub} (${l.code})` : l.name;
    setText(d); onChange(l.code, d); setOpen(false);
  }

  return (
    <Field label={label} error={error} className={className}>
      <div ref={wrap} className="relative">
        {kind === "airport" ? <Plane size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden /> : <MapPin size={16} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-muted" aria-hidden />}
        <input
          id={id} className="field ps-9" autoComplete="off" role="combobox" aria-expanded={open} aria-controls={`${id}-list`} aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${id}-o${active}` : undefined} placeholder={placeholder} value={text}
          onChange={(e) => { setText(e.target.value); onChange(kind === "airport" ? "" : e.target.value, e.target.value); query(e.target.value); }}
          onFocus={() => query(text)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, items.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
            else if (e.key === "Enter" && open && active >= 0) { e.preventDefault(); pickItem(items[active]); }
            else if (e.key === "Escape") setOpen(false);
          }}
        />
        {open && items.length > 0 && (
          <ul id={`${id}-list`} role="listbox" className="absolute z-30 mt-1 max-h-72 w-full min-w-64 overflow-auto rounded-xl border border-line bg-white py-1 shadow-[var(--shadow-pop)]">
            {items.map((l, i) => (
              <li key={l.code + l.name} id={`${id}-o${i}`} role="option" aria-selected={i === active}
                onMouseDown={(e) => { e.preventDefault(); pickItem(l); }}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${i === active ? "bg-sky" : "hover:bg-sky/60"}`}>
                <span><span className="font-semibold text-navy">{l.name}</span> <span className="text-muted">{kind === "airport" ? l.sub : l.sub.length === 2 ? l.sub : l.sub}</span></span>
                {kind === "airport" && <span className="rounded bg-sky px-1.5 py-0.5 text-xs font-bold text-primary">{l.code}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Field>
  );
}

export function DateInput({ label, value, onChange, min, error, className, disabled }: {
  label: string; value: string; onChange: (v: string) => void; min?: string; error?: string; className?: string; disabled?: boolean;
}) {
  return (
    <Field label={label} error={error} className={className}>
      <input type="date" className="field" value={value} min={min} disabled={disabled} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function TimeInput({ label, value, onChange, className }: { label: string; value: string; onChange: (v: string) => void; className?: string }) {
  return (
    <Field label={label} className={className}>
      <input type="time" className="field" value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

export function Counter({ label, hint, value, min, max, onChange }: { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <div><div className="text-sm font-semibold text-navy">{label}</div>{hint && <div className="text-xs text-muted">{hint}</div>}</div>
      <div className="flex items-center gap-3">
        <button type="button" className="grid h-8 w-8 place-items-center rounded-full border border-line text-navy hover:border-primary disabled:opacity-40" disabled={value <= min} onClick={() => onChange(value - 1)} aria-label={`Fewer ${label}`}><Minus size={14} /></button>
        <span className="w-5 text-center text-sm font-bold tabular-nums" aria-live="polite">{value}</span>
        <button type="button" className="grid h-8 w-8 place-items-center rounded-full border border-line text-navy hover:border-primary disabled:opacity-40" disabled={value >= max} onClick={() => onChange(value + 1)} aria-label={`More ${label}`}><Plus size={14} /></button>
      </div>
    </div>
  );
}

/** Popover with passenger / room counters. `rows` describes each counter. */
export function CountersPopover({ label, summary, rows, error, className }: {
  label: string; summary: string; error?: string; className?: string;
  rows: { label: string; hint?: string; value: number; min: number; max: number; onChange: (n: number) => void }[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <Field label={label} error={error} className={className}>
      <div ref={ref} className="relative">
        <button type="button" className="field flex items-center gap-2 text-start" aria-expanded={open} onClick={() => setOpen((o) => !o)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
          <Users size={16} className="text-muted" aria-hidden /><span className="truncate">{summary}</span>
        </button>
        {open && (
          <div className="absolute end-0 z-30 mt-1 w-72 rounded-xl border border-line bg-white p-4 shadow-[var(--shadow-pop)]">
            {rows.map((r) => <Counter key={r.label} {...r} />)}
            <button type="button" className="btn btn-primary mt-2 w-full py-2" onClick={() => setOpen(false)}>Done</button>
          </div>
        )}
      </div>
    </Field>
  );
}

export function SelectInput({ label, value, onChange, options, className }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][]; className?: string }) {
  return (
    <Field label={label} className={className}>
      <select className="field" value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </Field>
  );
}

export function TextInput({ label, value, onChange, error, placeholder, className, type = "text" }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; className?: string; type?: string }) {
  return (
    <Field label={label} error={error} className={className}>
      <input type={type} className="field" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}
