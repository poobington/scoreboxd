"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPassword, type ResetPasswordState } from "./actions";

export function ResetPasswordForm() {
  const [state, formAction, pending] = useActionState<
    ResetPasswordState,
    FormData
  >(resetPassword, {});

  if (state.expired) {
    return (
      <div className="register-sent" role="alert">
        <h2>This reset link has expired</h2>
        <p>
          <Link href="/forgot-password">Request a new link</Link> to choose a
          new password.
        </p>
      </div>
    );
  }

  // Connects an input to its error message for screen readers.
  const errorProps = (field: keyof NonNullable<ResetPasswordState["errors"]>) =>
    state.errors?.[field]
      ? { "aria-invalid": true, "aria-describedby": `${field}-error` }
      : {};

  const fieldError = (field: keyof NonNullable<ResetPasswordState["errors"]>) =>
    state.errors?.[field] && (
      <p id={`${field}-error`} className="register-error">
        {state.errors[field][0]}
      </p>
    );

  return (
    <form action={formAction} className="register-form">
      <div className="register-field">
        <label htmlFor="password">New password</label>
        <input
          id="password"
          name="password"
          autoComplete="new-password"
          type="password"
          placeholder="At least 8 characters"
          minLength={8}
          maxLength={72}
          required
          {...errorProps("password")}
        />
        {fieldError("password")}
      </div>

      <div className="register-field">
        <label htmlFor="confirmPassword">Confirm new password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          type="password"
          placeholder="Enter your new password again"
          required
          {...errorProps("confirmPassword")}
        />
        {fieldError("confirmPassword")}
      </div>

      {state.formError && (
        <p className="register-error" role="alert">
          {state.formError}
        </p>
      )}

      <button type="submit" className="register-submit" disabled={pending}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
