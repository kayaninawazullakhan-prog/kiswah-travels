"use client";
import { Sparkles } from "lucide-react";

/** Opens LIA with a prompt. Only public page context is shared with the assistant. */
export function AskLia({ prompt, label, className = "" }: { prompt: string; label: string; className?: string }) {
  return (
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("lia:open", { detail: { prompt } }))}
      className={`inline-flex items-center gap-2 rounded-full border border-secondary/40 bg-sky px-4 py-2 text-sm font-semibold text-primary transition hover:bg-white ${className}`}>
      <Sparkles size={16} aria-hidden />{label}
    </button>
  );
}
