import Link from "next/link";
import { authenticate } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { PasswordField } from "@/components/PasswordField";
import { safeNext } from "@/lib/validation";

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string; error?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const signup = params.mode === "signup";
  const other = `/login?next=${encodeURIComponent(next)}${signup ? "" : "&mode=signup"}`;

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-4xl leading-[1.08] font-light tracking-tight">{signup ? "Create your account" : "Welcome back"}</h1>
      {params.error === "confirm" && (
        <p role="alert" className="text-sm text-down">That confirmation link failed or expired. Open it in the same browser you signed up in, or try signing in.</p>
      )}
      <ActionForm key={signup ? "signup" : "signin"} action={authenticate} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={signup ? "signup" : "signin"} />
        {signup && (
          <label className="block"><span className="label">Username (3–20 letters, numbers or _)</span>
            <input name="username" required pattern="[A-Za-z0-9_]{3,20}" autoCapitalize="none" autoComplete="username" className="input" /></label>
        )}
        <label className="block"><span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" className="input" /></label>
        <PasswordField autoComplete={signup ? "new-password" : "current-password"} />
        {signup && <PasswordField name="confirm" label="Confirm password" autoComplete="new-password" />}
        {signup && (
          <label className="flex items-start gap-2 text-sm text-muted">
            <input name="adult" type="checkbox" required className="mt-0.5 size-5 shrink-0 accent-accent" />
            <span>I am 18 or older and agree to the <Link href="/terms" className="text-accent underline">Terms</Link>.</span>
          </label>
        )}
        <Submit>{signup ? "Sign up" : "Sign in"}</Submit>
      </ActionForm>
      <Link href={other} className="block text-sm text-accent">
        {signup ? "Already have an account? Sign in" : "New to VEYRA? Create an account"}
      </Link>
    </div>
  );
}
