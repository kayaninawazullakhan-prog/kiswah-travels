/**
 * TEMPLATE for a real supplier adapter. Copy to e.g. `amadeus-flights.ts`, then:
 *  1. Read ONLY server-side env vars (process.env.MY_SUPPLIER_KEY). Never use NEXT_PUBLIC_*.
 *  2. Implement the methods your supplier really supports and set `capabilities` honestly.
 *  3. Validate supplier responses with Zod before mapping to `Offer` (see types.ts).
 *  4. Throw ProviderError for failures; the registry adds timeouts, logging and safe messages.
 *  5. Register it in registry.ts under REAL and set <SERVICE>_PROVIDER in .env.
 */
import { ProviderError, type ServiceProvider } from "../types";

export function exampleProvider(): ServiceProvider {
  const unsupported = (): never => { throw new ProviderError("UNSUPPORTED", "Not supported by this provider", 409); };
  return {
    id: "example", label: "Example supplier", service: "flights", demo: false,
    capabilities: { search: false, availability: false, pricing: false, details: false, book: false, status: false, cancel: false },
    search: async () => unsupported(), availability: async () => unsupported(), price: async () => unsupported(),
    details: async () => unsupported(), book: async () => unsupported(), status: async () => unsupported(), cancel: async () => unsupported(),
  };
}
