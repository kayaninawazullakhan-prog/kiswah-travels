"use client";
import Link from "next/link";
import { useActionState } from "react";
import type { FormState } from "@/app/actions/auth";

type Field = { name: string; label: string; type?: string; autoComplete?: string };
export function AuthForm({ action, fields, submit, next, token, successText, footer }: {
  action: (s: FormState, fd: FormData) => Promise<FormState>; fields: Field[]; submit: string; next?: string; token?: string; successText?: string; footer?: React.ReactNode;
}) {
  const [s, run, pending] = useActionState<FormState, FormData>(action, {});
  if (s.ok && successText) return <div role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-900">{successText}</div>;
  return (
    <form action={run} className="space-y-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {token && <input type="hidden" name="token" value={token} />}
      {s.error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-danger">{s.error}</div>}
      {fields.map((f) => (
        <div key={f.name}>
          <label htmlFor={f.name} className="label">{f.label}</label>
          <input id={f.name} name={f.name} type={f.type ?? "text"} autoComplete={f.autoComplete} className="field" aria-invalid={!!s.fieldErrors?.[f.name]} />
          {s.fieldErrors?.[f.name] && <p role="alert" className="mt-1 text-xs text-danger">{s.fieldErrors[f.name]}</p>}
        </div>
      ))}
      <button className="btn btn-primary w-full py-3" disabled={pending}>{pending ? "Please wait…" : submit}</button>
      {footer}
    </form>
  );
}
export const AuthLink = ({ href, children }: { href: string; children: React.ReactNode }) => <Link href={href} className="font-semibold text-primary hover:underline">{children}</Link>;
