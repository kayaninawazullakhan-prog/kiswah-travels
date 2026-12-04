import { z } from "zod";
import { AIRPORT_CODES } from "../locations";
import type { ServiceKey } from "./types";

const today = () => new Date().toISOString().slice(0, 10);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid date").refine((d) => d >= today(), "Date cannot be in the past");
const optDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("").transform(() => undefined));
const int = (min: number, max: number, def: number) =>
  z.coerce.number().int().min(min).max(max).default(def);
const text = (max = 60) => z.string().trim().min(2, "Required").max(max);
const time = z.string().regex(/^\d{2}:\d{2}$/).default("10:00");

const airport = z.string().toUpperCase().refine((c) => AIRPORT_CODES.has(c), "Choose an airport from the list");

const flights = z
  .object({
    trip: z.enum(["oneway", "round", "multi"]).default("oneway"),
    from: airport, to: airport, date: isoDate, returnDate: optDate,
    adults: int(1, 9, 1), children: int(0, 8, 0), infants: int(0, 9, 0),
    cabin: z.enum(["ECONOMY", "PREMIUM_ECONOMY", "BUSINESS", "FIRST"]).default("ECONOMY"),
    legs: z.string().max(400).optional(), // multi-city: "DEL-DXB-2026-12-10,DXB-LHR-2026-12-15"
  })
  .superRefine((v, ctx) => {
    if (v.trip !== "multi" && v.from === v.to) ctx.addIssue({ code: "custom", path: ["to"], message: "Origin and destination must differ" });
    if (v.trip === "round" && !v.returnDate) ctx.addIssue({ code: "custom", path: ["returnDate"], message: "Choose a return date" });
    if (v.returnDate && v.returnDate < v.date) ctx.addIssue({ code: "custom", path: ["returnDate"], message: "Return must be after departure" });
    if (v.adults + v.children > 9) ctx.addIssue({ code: "custom", path: ["adults"], message: "Maximum 9 travellers" });
    if (v.infants > v.adults) ctx.addIssue({ code: "custom", path: ["infants"], message: "One infant per adult" });
  });

const hotels = z
  .object({ city: text(), checkin: isoDate, checkout: isoDate, rooms: int(1, 5, 1), adults: int(1, 12, 2), children: int(0, 8, 0) })
  .refine((v) => v.checkout > v.checkin, { path: ["checkout"], message: "Check-out must be after check-in" })
  .refine((v) => (Date.parse(v.checkout) - Date.parse(v.checkin)) / 864e5 <= 30, { path: ["checkout"], message: "Maximum 30 nights" });

const trains = z
  .object({ from: text(), to: text(), date: isoDate, returnDate: optDate, adults: int(1, 9, 1), children: int(0, 8, 0), klass: z.enum(["STANDARD", "FIRST", "SLEEPER"]).default("STANDARD") })
  .refine((v) => v.from.toLowerCase() !== v.to.toLowerCase(), { path: ["to"], message: "Stations must differ" });

const buses = z
  .object({ from: text(), to: text(), date: isoDate, returnDate: optDate, adults: int(1, 9, 1) })
  .refine((v) => v.from.toLowerCase() !== v.to.toLowerCase(), { path: ["to"], message: "Cities must differ" });

const cars = z
  .object({ pickup: text(80), dropoff: text(80).optional().or(z.literal("").transform(() => undefined)), pickupDate: isoDate, pickupTime: time, dropoffDate: isoDate, dropoffTime: time, age: int(18, 99, 30) })
  .refine((v) => v.dropoffDate >= v.pickupDate, { path: ["dropoffDate"], message: "Drop-off must be after pick-up" });

const transfers = z.object({ pickup: text(80), destination: text(80), date: isoDate, time, adults: int(1, 16, 2), luggage: int(0, 20, 2) });
const cruises = z.object({ region: text(60).default("Anywhere"), month: z.string().regex(/^\d{4}-\d{2}$/).optional().or(z.literal("").transform(() => undefined)), nights: z.enum(["any", "3-5", "6-9", "10+"]).default("any") });
const holidays = z.object({ destination: text(60), from: optDate, nights: int(2, 30, 7), adults: int(1, 9, 2), children: int(0, 8, 0), style: z.string().max(30).default("any") });
const activities = z.object({ destination: text(60), date: optDate, category: z.string().max(30).default("any"), adults: int(1, 12, 2) });

export const SEARCH_SCHEMAS = { flights, hotels, trains, buses, cars, transfers, cruises, holidays, activities } as const;

export function parseSearch(service: ServiceKey, input: unknown) {
  return SEARCH_SCHEMAS[service].safeParse(input);
}
