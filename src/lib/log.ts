// Minimal structured logger. Never pass secrets, card data, passwords or full personal details in `meta`.
type Meta = Record<string, unknown>;
const emit = (level: "info" | "warn" | "error", msg: string, meta?: Meta) => {
  const line = JSON.stringify({ t: new Date().toISOString(), level, msg, ...meta });
  (level === "error" ? console.error : level === "warn" ? console.warn : console.log)(line);
};
export const logger = {
  info: (m: string, meta?: Meta) => emit("info", m, meta),
  warn: (m: string, meta?: Meta) => emit("warn", m, meta),
  error: (m: string, meta?: Meta) => emit("error", m, meta),
};
