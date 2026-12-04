import "server-only";
import { env } from "../env";

/** Provider-neutral chat types. Swap the model by changing AI_PROVIDER; nothing else in the app changes. */
export type ToolDef = { name: string; description: string; schema: Record<string, unknown> };
export type ToolCall = { id: string; name: string; input: Record<string, unknown> };
export type LlmMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string; toolCalls?: ToolCall[] }
  | { role: "tool"; results: { id: string; name: string; content: string }[] };
export type LlmReply = { text: string; toolCalls: ToolCall[] };
export interface LlmProvider { id: string; model: string; chat(a: { system: string; messages: LlmMessage[]; tools: ToolDef[] }): Promise<LlmReply> }

export class AiError extends Error { constructor(public code: "AI_NOT_CONFIGURED" | "AI_UPSTREAM" | "AI_TIMEOUT", message: string) { super(message); } }

async function post(url: string, headers: Record<string, string>, body: unknown, ms = 30000) {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), ms);
  try {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body), signal: ac.signal, cache: "no-store" });
    if (!res.ok) throw new AiError("AI_UPSTREAM", `AI provider returned ${res.status}`);
    return (await res.json()) as Record<string, unknown>;
  } catch (e) {
    if (e instanceof AiError) throw e;
    throw new AiError((e as Error).name === "AbortError" ? "AI_TIMEOUT" : "AI_UPSTREAM", "AI provider unreachable");
  } finally { clearTimeout(t); }
}

function anthropic(key: string, model: string): LlmProvider {
  return {
    id: "anthropic", model,
    async chat({ system, messages, tools }) {
      const msgs = messages.map((m) => {
        if (m.role === "user") return { role: "user", content: m.content };
        if (m.role === "assistant") return { role: "assistant", content: [...(m.content ? [{ type: "text", text: m.content }] : []), ...(m.toolCalls ?? []).map((c) => ({ type: "tool_use", id: c.id, name: c.name, input: c.input }))] };
        return { role: "user", content: m.results.map((r) => ({ type: "tool_result", tool_use_id: r.id, content: r.content })) };
      });
      const r = await post(`${process.env.ANTHROPIC_BASE_URL ?? "https://api.anthropic.com"}/v1/messages`, { "x-api-key": key, "anthropic-version": "2023-06-01" },
        { model, max_tokens: 1500, system, messages: msgs, tools: tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.schema })) });
      const blocks = (r.content as { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> }[]) ?? [];
      return {
        text: blocks.filter((b) => b.type === "text").map((b) => b.text).join("\n").trim(),
        toolCalls: blocks.filter((b) => b.type === "tool_use").map((b) => ({ id: b.id!, name: b.name!, input: b.input ?? {} })),
      };
    },
  };
}

const geminiSchema = (s: unknown): unknown => {
  if (Array.isArray(s)) return s.map(geminiSchema);
  if (s && typeof s === "object") return Object.fromEntries(Object.entries(s).filter(([k]) => !["$schema", "additionalProperties", "$id"].includes(k)).map(([k, v]) => [k, geminiSchema(v)]));
  return s;
};

function google(key: string, model: string): LlmProvider {
  return {
    id: "google", model,
    async chat({ system, messages, tools }) {
      const contents = messages.map((m) => {
        if (m.role === "user") return { role: "user", parts: [{ text: m.content }] };
        if (m.role === "assistant") return { role: "model", parts: [...(m.content ? [{ text: m.content }] : []), ...(m.toolCalls ?? []).map((c) => ({ functionCall: { name: c.name, args: c.input } }))] };
        return { role: "user", parts: m.results.map((r) => ({ functionResponse: { name: r.name, response: { result: r.content } } })) };
      });
      const r = await post(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, { "x-goog-api-key": key },
        { systemInstruction: { parts: [{ text: system }] }, contents, tools: [{ functionDeclarations: tools.map((t) => ({ name: t.name, description: t.description, parameters: geminiSchema(t.schema) })) }] });
      const parts = ((r.candidates as { content?: { parts?: { text?: string; functionCall?: { name: string; args: Record<string, unknown> } }[] } }[])?.[0]?.content?.parts) ?? [];
      return {
        text: parts.map((p) => p.text ?? "").join("").trim(),
        toolCalls: parts.filter((p) => p.functionCall).map((p, i) => ({ id: `g${Date.now()}${i}`, name: p.functionCall!.name, input: p.functionCall!.args ?? {} })),
      };
    },
  };
}

/** Returns the configured model, or null (LIA then runs in clearly-labelled basic mode). */
export function getLlm(): LlmProvider | null {
  const e = env();
  const which = e.AI_PROVIDER ?? (e.ANTHROPIC_API_KEY ? "anthropic" : e.GOOGLE_AI_API_KEY ? "google" : undefined);
  if (which === "anthropic" && e.ANTHROPIC_API_KEY) return anthropic(e.ANTHROPIC_API_KEY, e.AI_MODEL ?? "claude-sonnet-5-5");
  if (which === "google" && e.GOOGLE_AI_API_KEY) return google(e.GOOGLE_AI_API_KEY, e.AI_MODEL ?? "gemini-2.5-flash");
  return null;
}
