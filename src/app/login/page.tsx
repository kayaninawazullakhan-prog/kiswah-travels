import type { Metadata } from "next";
import { AuthForm, AuthLink } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { loginAction } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="Welcome back" sub="Sign in to manage your bookings.">
      <AuthForm action={loginAction} next={next} submit="Sign in" fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Password", type: "password", autoComplete: "current-password" }]}
        footer={<div className="flex justify-between text-sm"><AuthLink href="/forgot-password">Forgot password?</AuthLink><AuthLink href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>Create account</AuthLink></div>} />
    </AuthShell>
  );
}
