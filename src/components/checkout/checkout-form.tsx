"use client";
import { useActionState, useState } from "react";
import { createBookingAction, type BookingState } from "@/app/actions/booking";

const TITLES = ["Mr", "Mrs", "Ms", "Miss", "Mstr", "Dr"];

export function CheckoutForm({ offerIds, quote, defaultPax, user }: { offerIds: string; quote: boolean; defaultPax: number; user?: { name: string; email: string } | null }) {
  const [state, action, pending] = useActionState<BookingState, FormData>(createBookingAction, {});
  const [pax, setPax] = useState(defaultPax);
  const fe = state.fieldErrors ?? {};
  const err = (k: string) => fe[k] && <p role="alert" className="mt-1 text-xs text-danger">{fe[k]}</p>;
  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="offers" value={offerIds} />
      {state.error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-danger">{state.error}</div>}
      <section className="card p-6">
        <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Travellers</h2>
          <div className="flex items-center gap-2 text-sm"><button type="button" className="btn btn-outline px-3 py-1" disabled={pax <= 1} onClick={() => setPax(pax - 1)} aria-label="Remove traveller">−</button><span>{pax}</span><button type="button" className="btn btn-outline px-3 py-1" disabled={pax >= 9} onClick={() => setPax(pax + 1)} aria-label="Add traveller">+</button></div></div>
        <p className="mt-1 text-sm text-muted">Enter names exactly as on the passport or ID.</p>
        {Array.from({ length: pax }).map((_, i) => (
          <fieldset key={i} className="mt-4 grid gap-3 sm:grid-cols-[90px_1fr_1fr_130px_150px]">
            <legend className="mb-2 text-sm font-bold text-navy">Traveller {i + 1}</legend>
            <div><label className="label" htmlFor={`t${i}t`}>Title</label><select id={`t${i}t`} name={`t${i}_title`} className="field">{TITLES.map((t) => <option key={t}>{t}</option>)}</select></div>
            <div><label className="label" htmlFor={`t${i}f`}>First name</label><input id={`t${i}f`} name={`t${i}_firstName`} className="field" autoComplete="given-name" />{err(`travellers.${i}.firstName`)}</div>
            <div><label className="label" htmlFor={`t${i}l`}>Last name</label><input id={`t${i}l`} name={`t${i}_lastName`} className="field" autoComplete="family-name" />{err(`travellers.${i}.lastName`)}</div>
            <div><label className="label" htmlFor={`t${i}g`}>Gender</label><select id={`t${i}g`} name={`t${i}_gender`} className="field" defaultValue=""><option value="">Select</option><option value="m">Male</option><option value="f">Female</option></select>{err(`travellers.${i}.gender`)}</div>
            <div><label className="label" htmlFor={`t${i}d`}>Date of birth</label><input id={`t${i}d`} type="date" name={`t${i}_dateOfBirth`} className="field" />{err(`travellers.${i}.dateOfBirth`)}</div>
            <input type="hidden" name={`t${i}_type`} value="adult" />
          </fieldset>
        ))}
      </section>
      <section className="card p-6">
        <h2 className="text-xl font-extrabold">Contact details</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="field" defaultValue={user?.name} autoComplete="name" />{err("name")}</div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" className="field" defaultValue={user?.email} autoComplete="email" />{err("email")}</div>
          <div><label className="label" htmlFor="phone">Phone / WhatsApp</label><input id="phone" name="phone" type="tel" className="field" autoComplete="tel" placeholder="+91 …" />{err("phone")}</div>
        </div>
        <div className="mt-4"><label className="label" htmlFor="notes">{quote ? "Anything we should know? (dates, budget, preferences)" : "Special requests (optional)"}</label><textarea id="notes" name="notes" rows={3} maxLength={1000} className="field" /></div>
      </section>
      <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="terms" className="mt-1 h-4 w-4 accent-primary" /><span>I agree to the <a href="/terms" target="_blank" className="font-semibold text-primary underline">terms</a> and <a href="/privacy" target="_blank" className="font-semibold text-primary underline">privacy policy</a>.</span></label>
      {err("terms")}
      <button className="btn btn-primary w-full py-3.5 text-base" disabled={pending}>{pending ? "Please wait…" : quote ? "Send quote request" : "Continue to secure payment"}</button>
    </form>
  );
}
