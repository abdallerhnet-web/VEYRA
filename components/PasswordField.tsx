"use client";

import { useState } from "react";

export function PasswordField({
  name = "password",
  label = "Password (8+ characters)",
  autoComplete,
}: {
  name?: string;
  label?: string;
  autoComplete: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <span className="label">{label}</span>
      <span className="relative block">
        <input name={name} type={visible ? "text" : "password"} required minLength={8} autoComplete={autoComplete} className="input pr-20" />
        <button
          type="button"
          onClick={() => setVisible(!visible)}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 px-4 text-sm font-medium text-accent"
        >
          {visible ? "Hide" : "Show"}
        </button>
      </span>
    </label>
  );
}
