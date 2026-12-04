import type { ImageKey } from "../images";
import type { Money } from "../currency";

export const SERVICES = ["flights", "hotels", "trains", "buses", "cars", "transfers", "cruises", "holidays", "activities"] as const;
export type ServiceKey = (typeof SERVICES)[number];
export const isService = (v: string): v is ServiceKey => (SERVICES as readonly string[]).includes(v);

export const SERVICE_LABEL: Record<ServiceKey, string> = {
  flights: "Flights", hotels: "Hotels", trains: "Trains", buses: "Buses", cars: "Car rentals",
  transfers: "Airport transfers", cruises: "Cruises", holidays: "Holiday packages", activities: "Tours & activities",
};

// Maps a URL service key to the Prisma `Service` enum.
export const PRISMA_SERVICE = {
  flights: "FLIGHT", hotels: "HOTEL", trains: "TRAIN", buses: "BUS", cars: "CAR", transfers: "TRANSFER",
  cruises: "CRUISE", holidays: "HOLIDAY", activities: "ACTIVITY",
} as const;

export type Fact = { label: string; value: string };
export type DataValue = string | number | boolean | string[];

/** One normalised, bookable (or demo) result from any provider. */
export type Offer = {
  id: string;
  service: ServiceKey;
  providerId: string;
  /** true = illustrative sample content generated locally. Never purchasable. */
  demo: boolean;
  title: string;
  subtitle?: string;
  imageKey?: ImageKey;
  gallery?: ImageKey[];
  imageUrl?: string; // provider-supplied photo (https only)
  price: Money;
  priceUnit: string; // "total", "per night", "per day", "per person"
  rating?: number; // 0-10
  ratingCount?: number;
  stars?: number;
  tags: string[];
  facts: Fact[];
  data: Record<string, DataValue>;
  refundable?: boolean;
  bookable: boolean;
};

export type Availability = { available: boolean; seatsLeft?: number };
export type BookRequest = {
  offer: Offer;
  travellers: { title: string; firstName: string; lastName: string; dateOfBirth?: string; type: "adult" | "child" | "infant" }[];
  contact: { name: string; email: string; phone: string };
  paymentRef: string;
};
export type BookResult = { providerRef: string; status: "confirmed" | "pending" };
export type BookingState = { status: "confirmed" | "pending" | "cancelled" | "failed"; providerRef: string };

export type Capabilities = {
  search: boolean; availability: boolean; pricing: boolean; details: boolean; book: boolean; status: boolean; cancel: boolean;
};

export type SearchQuery = Record<string, string>;

/**
 * Every supplier integration implements this. A supplier only needs to implement what it supports;
 * unsupported operations must set the matching capability to false and throw ProviderError("UNSUPPORTED").
 */
export interface ServiceProvider {
  id: string;
  label: string;
  service: ServiceKey;
  demo: boolean;
  capabilities: Capabilities;
  search(q: SearchQuery): Promise<Offer[]>;
  availability(offer: Offer): Promise<Availability>;
  /** Re-price immediately before payment. Return the supplier's current price. */
  price(offer: Offer): Promise<Money>;
  details(offer: Offer): Promise<Offer>;
  book(req: BookRequest): Promise<BookResult>;
  status(providerRef: string): Promise<BookingState>;
  cancel(providerRef: string): Promise<{ cancelled: boolean }>;
}

export type ProviderErrorCode = "NOT_CONNECTED" | "TIMEOUT" | "UNAVAILABLE" | "PRICE_CHANGED" | "VALIDATION" | "UNSUPPORTED" | "UPSTREAM";

export class ProviderError extends Error {
  constructor(public code: ProviderErrorCode, message: string, public status = 502) {
    super(message);
  }
}
