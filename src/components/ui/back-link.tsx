"use client";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

export function BackLink({ label = "Back to results" }: { label?: string }) {
  const router = useRouter();
  return <button type="button" onClick={() => router.back()} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-primary"><ChevronLeft size={16} aria-hidden />{label}</button>;
}
