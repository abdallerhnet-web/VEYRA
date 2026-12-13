"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/app/actions";

export function ActionForm({
  action,
  children,
  className = "",
}: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  children: React.ReactNode;
  className?: string;
}) {
  const [state, formAction] = useActionState(action, {});
  return (
    <form action={formAction} className={className}>
      {children}
      {state.error && <p role="alert" className="text-sm text-down">{state.error}</p>}
      {state.message && <p role="status" className="text-sm text-accent">{state.message}</p>}
    </form>
  );
}

export function Submit({ children, variant = "primary" }: { children: React.ReactNode; variant?: "primary" | "ghost" }) {
  const { pending } = useFormStatus();
  return (
    <button disabled={pending} className={variant === "primary" ? "btn-primary" : "btn-ghost"}>
      {pending ? "Please wait…" : children}
    </button>
  );
}
