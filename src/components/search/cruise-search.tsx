"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Search } from "lucide-react";
import { SelectInput } from "./fields";

export function CruiseSearch() {
  const router = useRouter();
  const [region, setRegion] = useState("Mediterranean");
  const [nights, setNights] = useState("any");
  const [month, setMonth] = useState("");
  return (
    <form className="rounded-3xl bg-white p-5 shadow-[var(--shadow-pop)] sm:p-6" onSubmit={(e) => {
      e.preventDefault();
      const q = new URLSearchParams({ region, nights, ...(month ? { month } : {}) });
      router.push(`/results/cruises?${q}`);
    }}>
      <div className="grid gap-4 md:grid-cols-4">
        <SelectInput label="Destination" value={region} onChange={setRegion} options={[["Mediterranean", "Mediterranean"], ["Arabia", "Arabian Gulf"], ["Caribbean", "Caribbean"], ["Asia", "Asia"], ["Anywhere", "Anywhere"]]} />
        <div><label className="label">Sailing month</label><input type="month" className="field" value={month} onChange={(e) => setMonth(e.target.value)} /></div>
        <SelectInput label="Length" value={nights} onChange={setNights} options={[["any", "Any length"], ["3-5", "3-5 nights"], ["6-9", "6-9 nights"], ["10+", "10+ nights"]]} />
        <div className="flex items-end"><button className="btn btn-primary w-full py-3.5"><Search size={18} aria-hidden />Search cruises</button></div>
      </div>
    </form>
  );
}
