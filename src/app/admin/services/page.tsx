import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { providerEnvName, listAdapters } from "@/lib/providers/registry";
import { PRISMA_SERVICE, SERVICES, SERVICE_LABEL } from "@/lib/providers/types";
import { demoMode, env } from "@/lib/env";
import { getLlm } from "@/lib/ai/provider";
import { usage } from "@/lib/ai/limits";
import { setProviderEnabledAction } from "@/app/actions/admin";
export const dynamic = "force-dynamic";

export default async function Services() {
  await requireAdmin();
  const settings = await prisma.providerSetting.findMany();
  const e = env(); const llm = getLlm(); const u = usage();
  const integrations: [string, string, boolean, string][] = [
    ["LIA language model", "AI_PROVIDER + ANTHROPIC_API_KEY or GOOGLE_AI_API_KEY", !!llm, llm ? `${llm.id}: ${llm.model}` : "Basic mode (rule-based, no AI model)"],
    ["Google Search grounding", "GOOGLE_AI_API_KEY", !!e.GOOGLE_AI_API_KEY, "Current travel research with sources"],
    ["Google Maps Platform (Places, Routes, Geocoding)", "GOOGLE_MAPS_API_KEY", !!e.GOOGLE_MAPS_API_KEY, "Place details and routes"],
    ["Events (Ticketmaster Discovery)", "TICKETMASTER_API_KEY", !!e.TICKETMASTER_API_KEY, "Real events"],
  ];
  return (
    <div className="space-y-4"><h1 className="text-3xl font-extrabold">Services &amp; providers</h1>
      <p className="text-sm text-muted">Shows configuration status only. Secret keys are never displayed; set them in the server environment (.env). Demo content: <b>{demoMode() ? "ON" : "OFF"}</b>.</p>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-sky"><tr>{["LIA integration", "Env variable(s)", "Status", "Notes"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{integrations.map(([n, v, ok, note]) => <tr key={n} className="border-t border-line"><td className="p-3 font-semibold">{n}</td><td className="p-3 font-mono text-xs">{v}</td><td className="p-3"><span className={`chip ${ok ? "" : "!bg-amber-50 !text-amber-800"}`}>{ok ? "Connected" : "Not connected"}</span></td><td className="p-3 text-muted">{note}</td></tr>)}</tbody></table></div>
      <p className="text-sm text-muted">LIA today ({u.day || "no calls yet"}): {u.llmCalls}/{u.dailyLimit} model calls, {u.running} running, {u.waiting} queued. Limit set by LIA_DAILY_LLM_CALLS.</p>
      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead className="bg-sky"><tr>{["Service", "Env variable", "Selected provider", "Adapters installed", "Status"].map((h) => <th key={h} className="p-3 text-start">{h}</th>)}</tr></thead>
        <tbody>{SERVICES.map((s) => {
          const name = providerEnvName(s); const sel = process.env[name]?.trim().toLowerCase();
          const installed = listAdapters(s); const ps = PRISMA_SERVICE[s];
          const row = sel ? settings.find((x) => x.service === ps && x.providerId === sel) : undefined;
          const status = !sel ? (demoMode() ? "Demo content" : "Not connected") : !installed.includes(sel) ? "Adapter missing" : row && !row.enabled ? "Switched off" : "Connected";
          return <tr key={s} className="border-t border-line"><td className="p-3 font-semibold">{SERVICE_LABEL[s]}</td><td className="p-3 font-mono text-xs">{name}</td><td className="p-3">{sel ?? "none"}</td><td className="p-3">{installed.join(", ") || "none yet"}</td>
            <td className="p-3"><span className="chip">{status}</span>{sel && installed.includes(sel) && <form action={setProviderEnabledAction} className="mt-1 inline-block"><input type="hidden" name="service" value={ps} /><input type="hidden" name="providerId" value={sel} /><input type="hidden" name="enabled" value={row && !row.enabled ? "true" : "false"} /><button className="ms-2 text-xs font-semibold text-primary">{row && !row.enabled ? "Switch on" : "Switch off"}</button></form>}</td></tr>;
        })}</tbody></table></div></div>
  );
}
