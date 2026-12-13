import Link from "next/link";
import { authenticate } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { safeNext } from "@/lib/validation";

export const metadata = { title: "Sign in" };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; mode?: string; error?: string }> }) {
  const params = await searchParams;
  const next = safeNext(params.next);
  const signup = params.mode === "signup";
  const other = `/login?next=${encodeURIComponent(next)}${signup ? "" : "&mode=signup"}`;

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-semibold">{signup ? "Create your account" : "Welcome back"}</h1>
      {params.error === "confirm" && (
        <p role="alert" className="text-sm text-down">That confirmation link failed or expired. Open it in the same browser you signed up in, or try signing in.</p>
      )}
      <ActionForm key={signup ? "signup" : "signin"} action={authenticate} className="space-y-3">
        <input type="hidden" name="next" value={next} />
        <input type="hidden" name="mode" value={signup ? "signup" : "signin"} />
        <label className="block"><span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" className="input" /></label>
        <label className="block"><span className="label">Password (8+ characters)</span>
          <input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} className="input" /></label>
        {signup && (
          <label className="flex items-center gap-2 text-sm text-muted">
            <input name="adult" type="checkbox" required className="size-5 accent-accent" /> I am 18 or older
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
