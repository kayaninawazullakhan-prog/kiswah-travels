"use client";
import { useActionState } from "react";
import { contactAction, type ContactState } from "@/app/actions/contact";

export function ContactForm() {
  const [s, run, pending] = useActionState<ContactState, FormData>(contactAction, {});
  if (s.ok) return <div role="status" className="rounded-xl bg-green-50 p-5 text-green-900">Thank you. Your message has been received and our team will reply soon.</div>;
  const e = (k: string) => s.fieldErrors?.[k] && <p role="alert" className="mt-1 text-xs text-danger">{s.fieldErrors[k]}</p>;
  return (
    <form action={run} className="space-y-4" noValidate>
      {s.error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-danger">{s.error}</div>}
      <div className="hidden" aria-hidden><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <div><label className="label" htmlFor="c-name">Name</label><input id="c-name" name="name" className="field" autoComplete="name" />{e("name")}</div>
      <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" name="email" type="email" className="field" autoComplete="email" />{e("email")}</div>
      <div><label className="label" htmlFor="c-msg">How can we help?</label><textarea id="c-msg" name="message" rows={5} className="field" />{e("message")}</div>
      <button className="btn btn-primary" disabled={pending}>{pending ? "Sending…" : "Send message"}</button>
    </form>
  );
}
