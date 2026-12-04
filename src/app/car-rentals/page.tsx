import type { Metadata } from "next";
import { ServicePage } from "@/components/services/service-page";
import { SERVICE_CONTENT } from "@/lib/service-content";

const c = SERVICE_CONTENT["car-rentals"];
export const metadata: Metadata = { title: c.title, description: c.lead };
export default function Page() { return <ServicePage c={c} />; }
