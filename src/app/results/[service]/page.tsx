import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AskLia } from "@/components/lia/ask-lia";
import { ResultsView } from "@/components/results/results-view";
import { SearchPanel, type PanelService } from "@/components/search/search-panel";
import { CruiseSearch } from "@/components/search/cruise-search";
import { isService, SERVICE_LABEL } from "@/lib/providers/types";

export async function generateMetadata({ params }: { params: Promise<{ service: string }> }): Promise<Metadata> {
  const { service } = await params;
  return { title: isService(service) ? `${SERVICE_LABEL[service]} results` : "Results", robots: { index: false } };
}

export default async function ResultsPage({ params, searchParams }: { params: Promise<{ service: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { service } = await params;
  if (!isService(service)) notFound();
  const sp = await searchParams;
  const qs = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v] as [string, string]] : []))).toString();
  return (
    <div className="bg-canvas">
      <div className="bg-navy pb-8 pt-8">
        <div className="container-x">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold !text-white sm:text-3xl">{SERVICE_LABEL[service]}</h1><AskLia label={service === "flights" ? "Ask LIA to find a better flight" : service === "hotels" ? "Ask LIA to find a hotel near this location" : `Ask LIA about ${SERVICE_LABEL[service].toLowerCase()}`} prompt={`Help me choose: compare the best ${SERVICE_LABEL[service].toLowerCase()} options for this search (${qs.slice(0, 200)}).`} /></div>
          {service === "cruises" ? <CruiseSearch /> : <SearchPanel key={qs} initial={service as PanelService} onDark lockTab />}
        </div>
      </div>
      <div className="container-x py-8 pb-24"><ResultsView service={service} qs={qs} /></div>
    </div>
  );
}
