import type { Metadata } from "next";
import { AuthForm, AuthLink } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { resetAction } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };
export default async function Reset({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token = "" } = await searchParams;
  return (
    <AuthShell title="Choose a new password">
      {/^[0-9a-f]{64}$/.test(token) ? (
        <AuthForm action={resetAction} token={token} submit="Update password" successText="Password updated. You have been signed out everywhere; please sign in with your new password." fields={[{ name: "password", label: "New password", type: "password", autoComplete: "new-password" }, { name: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" }]} />
      ) : <p className="text-sm text-muted">This link is invalid. <AuthLink href="/forgot-password">Request a new one</AuthLink>.</p>}
    </AuthShell>
  );
}
