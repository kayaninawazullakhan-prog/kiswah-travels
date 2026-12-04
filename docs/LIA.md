# LIA: AI travel assistant

LIA is available on every page (floating button) and is wired to the same search, booking and supplier code the website uses.

## How a request flows
1. Customer types or speaks a request. The browser sends only the last 12 messages plus the public page path and title to `POST /api/lia` (rate limited, size capped, Zod validated).
2. `src/lib/ai/agent.ts` runs the model with 17 tools (`src/lib/ai/tools.ts`). The model chooses tools; every tool input is validated with Zod.
3. Tools call the real code: `runSearch` (providers/adapters such as Duffel), Google Places/Routes/Geocoding, Google Search grounding, Ticketmaster, or local destination guides.
4. The UI cards come from tool results, **not from model text**, so prices, times and events cannot be invented by the model.
5. Selecting a result opens the normal details and checkout pages. Before payment the supplier price is re-checked; a booking is confirmed only after the verified payment webhook and supplier confirmation.

## What LIA cannot do (by design)
- It cannot book, pay, cancel, or run database queries. `createBooking` only returns a checkout link.
- It has no tool that reads customer accounts or bookings.
- Tool output (supplier or web text) is treated as data, not instructions.

## Modes
- **AI mode:** an AI key is set. Natural language, multi-step research, comparisons.
- **Basic mode:** no AI key. A rule-based parser handles simple requests ("flights from London to Dubai on 15 January for two adults") and still runs the real searches. The chat says it is in basic mode.

## Provider abstraction
`src/lib/ai/provider.ts` defines `LlmProvider`. Anthropic and Google Gemini are implemented. To add another, implement `chat()` and register it in `getLlm()`.

## Cost and load controls
Per-IP rate limit (12 messages/minute), max 6 concurrent agent runs with a short queue, hard daily model-call cap (`LIA_DAILY_LLM_CALLS`), 5 tool rounds per request, 12 s supplier timeouts. Counters are in memory (use Redis for several servers). Status appears in Admin, Services & providers.

## Connecting each API
| Capability | Env var | Where |
|---|---|---|
| AI model (Claude) | `ANTHROPIC_API_KEY` (+ optional `AI_PROVIDER=anthropic`, `AI_MODEL`) | console.anthropic.com |
| AI model (Gemini) and Google Search grounding | `GOOGLE_AI_API_KEY` | aistudio.google.com |
| Places, Routes, Geocoding | `GOOGLE_MAPS_API_KEY` | Google Cloud Console: enable "Places API (New)", "Routes API", "Geocoding API". Restrict the key to these APIs and to your server IP. If you later add a browser map, create a **separate** key restricted to your website domain. |
| Events | `TICKETMASTER_API_KEY` | developer.ticketmaster.com |
| Flights | `FLIGHTS_PROVIDER=duffel`, `DUFFEL_API_KEY` | duffel.com (implemented) |
| Hotels, trains, buses, cars, transfers, activities | `<SERVICE>_PROVIDER` + keys | adapters still to be written, see `docs/API.md` |

Google rules: show the Google attribution/source links LIA displays, respect quotas, and do not store Places content beyond what the Google terms allow. Google Search results are research, never booking inventory.

## Tested
Natural-language parsing, tool validation, expired offers, not-connected providers, the never-books rule, the tool-calling loop (with a clearly labelled mock model) and live Duffel sandbox flight searches. Not yet tested with a live AI key, live Google keys or Ticketmaster (no keys were available).
