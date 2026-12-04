# Connecting real suppliers

Every service (flights, hotels, trains, buses, cars, transfers, cruises, holidays, activities) goes through one interface, `ServiceProvider` in `src/lib/providers/types.ts`. Nothing in the UI knows which supplier is behind it.

## Adding a supplier
1. Copy `src/lib/providers/adapters/_template.ts` to `adapters/<name>.ts`.
2. Implement `search` (required) and whatever else the supplier supports. For anything unsupported set the capability flag to `false` and throw `ProviderError("UNSUPPORTED", ...)`.
3. Map supplier results to the `Offer` type. Set `bookable: true` only if `book()` really works. Never invent data the supplier did not return.
4. Register it in `src/lib/providers/registry.ts` (`REAL` map), for example `flights: { amadeus: async () => (await import("./adapters/amadeus")).amadeusFlights() }`.
5. Put the supplier keys in `.env` (server only, never `NEXT_PUBLIC_`) and set `FLIGHTS_PROVIDER=amadeus` (the variable name per service is listed in `.env.example`).
6. Set `DEMO_MODE=false` for production so sample content never appears.

Calls are wrapped by `withTimeout` (12s search, 25s book) which normalises errors. Offers are cached 45 minutes in `OfferCache` so a result can be opened, re-priced and booked by id.

## Payment and booking flow
1. Customer submits checkout. A `Booking` is created `PENDING_PAYMENT` (bookable offers) or `REQUESTED` (quote requests for demo or non-bookable items; amount 0).
2. Before payment, `provider.price()` re-prices; a changed price is refused.
3. `startPaymentAction` creates a Stripe Checkout Session server side.
4. Stripe calls `POST /api/webhooks/stripe`. The `Stripe-Signature` HMAC is verified (5 minute tolerance). Only then is the payment recorded (idempotent on the session id), the amount and currency checked against the booking, and `provider.book()` called.
5. Result: `CONFIRMED`, or `FAILED_NEEDS_ACTION` if the supplier could not book after payment (an admin then resolves or refunds). Admins cannot mark a booking `PAID` by hand.

Stripe setup: set `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`, and point a webhook for `checkout.session.completed` and `checkout.session.expired` at `https://<domain>/api/webhooks/stripe`.

## Endpoints
- `GET /api/search/{service}?...` returns `{status: "ok"|"not_connected"|"error", ...}`. Validated with the Zod schemas in `providers/schemas.ts`, rate limited.
- `GET /api/locations?q=` airport, city and station suggestions.
- `POST /api/webhooks/stripe` signed webhook only.
