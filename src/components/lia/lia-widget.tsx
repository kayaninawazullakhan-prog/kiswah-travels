"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Mic, Send, Trash2, X, Sparkles } from "lucide-react";
import { LiaAvatar } from "./lia-avatar";
import { Blocks } from "./lia-blocks";
import { usePrefs } from "../prefs-context";
import type { Block } from "@/lib/ai/tools";

type Msg = { role: "user" | "assistant"; content: string; blocks?: Block[]; steps?: string[]; mode?: "ai" | "basic"; error?: boolean };
const WELCOME = "Hello! I’m LIA, your personal AI travel assistant. I can help you find flights, hotels, trains, buses, car rentals, holidays, and amazing destinations. Where would you like to go?";
const SUGGESTIONS = ["Find me the cheapest flights.", "Find hotels in London.", "Compare flights to Dubai.", "Find trains in Europe.", "Find car rentals near the airport.", "Show me upcoming events.", "Plan my complete holiday."];
const KEY = "lia.history.v1";

type SR = { start(): void; stop(): void; lang: string; interimResults: boolean; onresult: ((e: { results: { 0: { 0: { transcript: string } } } }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };

export function LiaWidget() {
  const path = usePathname();
  const { locale } = usePrefs();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voice, setVoice] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);
  const recog = useRef<SR | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // History lives only in this browser tab (sessionStorage). No secrets are stored.
  useEffect(() => { try { const h = sessionStorage.getItem(KEY); if (h) setMsgs(JSON.parse(h)); } catch { /* ignore */ } setVoice(!!((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition)); }, []);
  useEffect(() => { try { sessionStorage.setItem(KEY, JSON.stringify(msgs.slice(-30))); } catch { /* ignore */ } bottom.current?.scrollIntoView({ block: "end" }); }, [msgs, busy, open]);

  const send = useCallback(async (text: string) => {
    const content = text.trim().slice(0, 1000);
    if (!content || busy) return;
    const next: Msg[] = [...msgs, { role: "user", content }];
    setMsgs(next); setInput(""); setBusy(true);
    try {
      const res = await fetch("/api/lia", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-12).map((m) => ({ role: m.role, content: m.content })), page: { path: path || "/", title: document.title.slice(0, 120) } }) });
      const j = await res.json();
      if (!res.ok) setMsgs([...next, { role: "assistant", content: j.error ?? "Something went wrong. Please try again.", error: true }]);
      else setMsgs([...next, { role: "assistant", content: j.reply, blocks: j.blocks, steps: j.steps, mode: j.mode }]);
    } catch { setMsgs([...next, { role: "assistant", content: "I could not reach the server. Check your connection and try again.", error: true }]); }
    finally { setBusy(false); }
  }, [msgs, busy, path]);

  useEffect(() => {
    const h = (e: Event) => { setOpen(true); const p = (e as CustomEvent<{ prompt?: string }>).detail?.prompt; if (p) setTimeout(() => void send(p), 50); };
    window.addEventListener("lia:open", h);
    return () => window.removeEventListener("lia:open", h);
  }, [send]);
  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 100); }, [open]);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); }; window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k); }, []);

  function mic() {
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return;
    if (listening) { recog.current?.stop(); return; }
    const r = new Ctor(); r.lang = { en: "en-GB", fr: "fr-FR", es: "es-ES", de: "de-DE", ar: "ar-SA" }[locale] ?? "en-GB"; r.interimResults = false;
    r.onresult = (e) => setInput(e.results[0][0].transcript);
    r.onend = () => setListening(false); r.onerror = () => setListening(false);
    recog.current = r; setListening(true); r.start();
  }

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open LIA, the AI travel assistant"
          className="fixed bottom-5 end-5 z-50 flex items-center gap-3 rounded-full bg-primary py-2.5 pe-5 ps-2.5 text-white shadow-[var(--shadow-pop)] transition hover:bg-navy focus-visible:outline-offset-4">
          <LiaAvatar size={40} /><span className="text-start leading-tight"><span className="block text-sm font-bold">Ask LIA</span><span className="block text-[11px] text-white/80">AI travel assistant</span></span>
        </button>
      )}
      {open && (
        <section role="dialog" aria-label="LIA, AI travel assistant" aria-modal="false"
          className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-5 sm:end-5 sm:h-[640px] sm:max-h-[calc(100vh-2.5rem)] sm:w-[400px] sm:rounded-3xl sm:border sm:border-line sm:shadow-[var(--shadow-pop)]">
          <header className="flex items-center gap-3 bg-gradient-to-r from-navy to-primary p-4 text-white">
            <LiaAvatar size={44} />
            <div className="min-w-0 flex-1"><h2 className="text-base font-bold !text-white">LIA</h2><p className="text-xs text-white/80">Live Intelligent Assistant</p></div>
            {msgs.length > 0 && <button onClick={() => { setMsgs([]); sessionStorage.removeItem(KEY); }} className="rounded-lg p-2 hover:bg-white/15" aria-label="Clear chat history"><Trash2 size={18} /></button>}
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-white/15" aria-label="Close chat"><X size={20} /></button>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto bg-canvas p-4" aria-live="polite">
            <Bubble role="assistant">{WELCOME}</Bubble>
            {msgs.length === 0 && (
              <div className="flex flex-wrap gap-2">{SUGGESTIONS.map((s) => <button key={s} onClick={() => void send(s)} className="rounded-full border border-secondary/40 bg-white px-3 py-1.5 text-xs font-semibold text-primary hover:bg-sky">{s}</button>)}</div>
            )}
            {msgs.map((m, i) => (
              <div key={i}>
                <Bubble role={m.role} error={m.error}>{m.content}</Bubble>
                {m.role === "assistant" && m.mode === "basic" && i === msgs.findIndex((x) => x.mode === "basic") && <p className="ms-10 mt-1 text-[10px] text-muted">Basic mode: the AI language model is not connected yet, so I understand simple requests only. Searches below are real.</p>}
                {m.steps && m.steps.length > 0 && <details className="ms-10 mt-1 text-[11px] text-muted"><summary className="cursor-pointer">What I did ({m.steps.length})</summary><ul className="mt-1 list-disc ps-4">{m.steps.map((s, k) => <li key={k}>{s}</li>)}</ul></details>}
                {m.blocks && m.blocks.length > 0 && <div className="ms-10"><Blocks blocks={m.blocks} /></div>}
              </div>
            ))}
            {busy && <div className="flex items-end gap-2"><LiaAvatar size={30} /><div className="rounded-2xl rounded-es-sm bg-white px-4 py-3 shadow-sm" role="status" aria-label="LIA is working"><span className="flex gap-1">{[0, 1, 2].map((d) => <i key={d} className="h-2 w-2 animate-bounce rounded-full bg-secondary" style={{ animationDelay: `${d * 150}ms` }} />)}</span></div><span className="pb-1 text-[11px] text-muted">LIA is working…</span></div>}
            <div ref={bottom} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); void send(input); }} className="flex items-center gap-2 border-t border-line bg-white p-3">
            <label htmlFor="lia-input" className="sr-only">Message LIA</label>
            <input id="lia-input" ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} maxLength={1000} placeholder={listening ? "Listening…" : "Ask about flights, hotels, trips…"} className="field !rounded-full !py-2.5" autoComplete="off" />
            {voice && <button type="button" onClick={mic} aria-pressed={listening} aria-label="Voice input" className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line ${listening ? "bg-danger text-white" : "text-primary hover:bg-sky"}`}><Mic size={18} /></button>}
            <button disabled={busy || !input.trim()} aria-label="Send" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-white disabled:opacity-40"><Send size={17} className="rtl:-scale-x-100" /></button>
          </form>
          <p className="flex items-center justify-center gap-1 bg-white pb-2 text-center text-[10px] text-muted"><Sparkles size={10} aria-hidden />LIA never books or pays for you. Prices come from suppliers and are re-checked before payment.</p>
        </section>
      )}
    </>
  );
}

function Bubble({ role, children, error }: { role: "user" | "assistant"; children: React.ReactNode; error?: boolean }) {
  if (role === "user") return <div className="flex justify-end"><p className="max-w-[85%] rounded-2xl rounded-ee-sm bg-primary px-4 py-2.5 text-sm text-white">{children}</p></div>;
  return <div className="flex items-end gap-2"><LiaAvatar size={30} /><p className={`max-w-[85%] rounded-2xl rounded-es-sm px-4 py-2.5 text-sm shadow-sm ${error ? "bg-red-50 text-danger" : "bg-white text-ink"}`}>{children}</p></div>;
}
