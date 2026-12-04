import type { Metadata } from "next";
import { AuthForm, AuthLink } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { registerAction } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };
export default async function Register({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <AuthShell title="Create your account" sub="Save travellers and track every booking.">
      <AuthForm action={registerAction} next={next} submit="Create account" fields={[{ name: "name", label: "Full name", autoComplete: "name" }, { name: "email", label: "Email", type: "email", autoComplete: "email" }, { name: "password", label: "Password (10+ characters, letters and numbers)", type: "password", autoComplete: "new-password" }, { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" }]}
        footer={<p className="text-center text-sm text-muted">Already registered? <AuthLink href="/login">Sign in</AuthLink></p>} />
    </AuthShell>
  );
}
