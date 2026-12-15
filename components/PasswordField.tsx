"use client";

import { useState } from "react";

export function PasswordField({ signup }: { signup: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="block">
      <span className="label">Password (8+ characters)</span>
      <span className="relative block">
        <input
          name="password"
          type={visible ? "text" : "password"}
          required
          minLength={8}
          autoComplete={signup ? "new-password" : "current-password"}
          className="input pr-20"
        />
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
