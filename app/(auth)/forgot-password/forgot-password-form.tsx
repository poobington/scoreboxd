"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type ForgotPasswordState } from "./actions";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<
    ForgotPasswordState,
    FormData
  >(requestPasswordReset, {});

  if (state.sentTo) {
    return (
      <div className="register-sent" role="status">
        <h2>Check your email</h2>
        <p>
          If <strong>{state.sentTo}</strong> has a Boxscore account, we sent it
          a link to reset your password.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="register-form">
      <div className="register-field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          autoComplete="email"
          type="email"
          placeholder="you@example.com"
          defaultValue={state.email}
          required
          {...(state.error && {
            "aria-invalid": true,
            "aria-describedby": "email-error",
          })}
        />
        {state.error && (
          <p id="email-error" className="register-error" role="alert">
            {state.error}
          </p>
        )}
      </div>

      <button type="submit" className="register-submit" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </button>

      <p className="register-login">
        Remembered it? <Link href="/">Sign in</Link>
      </p>
    </form>
  );
}
