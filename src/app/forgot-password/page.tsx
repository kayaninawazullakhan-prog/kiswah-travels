import type { Metadata } from "next";
import { AuthForm, AuthLink } from "@/components/account/auth-form";
import { AuthShell } from "@/components/account/auth-shell";
import { forgotAction } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Forgot password", robots: { index: false } };
export default function Forgot() {
  return (
    <AuthShell title="Reset your password" sub="We will email you a link if an account exists for that address.">
      <AuthForm action={forgotAction} submit="Send reset link" successText="If an account exists for that email, a reset link is on its way. It expires in 1 hour." fields={[{ name: "email", label: "Email", type: "email", autoComplete: "email" }]}
        footer={<p className="text-center text-sm"><AuthLink href="/login">Back to sign in</AuthLink></p>} />
    </AuthShell>
  );
}
