import "server-only";
import { env } from "../env";

/** Cost and concurrency controls for LIA. In-memory: use Redis if you run several servers. */
const MAX_CONCURRENT = 6;
const MAX_WAITING = 15;
let running = 0;
const waiters: (() => void)[] = [];

export async function withSlot<T>(fn: () => Promise<T>): Promise<T> {
  if (running >= MAX_CONCURRENT) {
    if (waiters.length >= MAX_WAITING) throw new Error("BUSY");
    await new Promise<void>((res) => waiters.push(res));
  }
  running++;
  try { return await fn(); } finally { running--; waiters.shift()?.(); }
}

let day = ""; let llmCalls = 0;
export function llmBudgetLeft(): boolean {
  const today = new Date().toISOString().slice(0, 10);
  if (day !== today) { day = today; llmCalls = 0; }
  return llmCalls < env().LIA_DAILY_LLM_CALLS;
}
export const countLlmCall = () => { llmCalls++; };
export const usage = () => ({ day, llmCalls, running, waiting: waiters.length, dailyLimit: env().LIA_DAILY_LLM_CALLS });
