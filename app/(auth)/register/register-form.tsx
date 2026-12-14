"use client";

import Link from "next/link";
import { useActionState } from "react";
import { register, type RegisterState } from "./actions";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    register,
    {},
  );

  if (state.sentTo) {
    return (
      <div className="register-sent" role="status">
        <h2>Check your email</h2>
        <p>
          We sent a verification link to <strong>{state.sentTo}</strong>.
          Click it to finish creating your account.
        </p>
      </div>
    );
  }

  // Connects an input to its error message for screen readers.
  const errorProps = (field: keyof NonNullable<RegisterState["errors"]>) =>
    state.errors?.[field]
      ? { "aria-invalid": true, "aria-describedby": `${field}-error` }
      : {};

  const fieldError = (field: keyof NonNullable<RegisterState["errors"]>) =>
    state.errors?.[field] && (
      <p id={`${field}-error`} className="register-error">
        {state.errors[field][0]}
      </p>
    );

  return (
    <form action={formAction} className="register-form">
      <div className="register-field">
        <label htmlFor="username">Username</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          type="text"
          placeholder="Choose a username"
          defaultValue={state.values?.username}
          minLength={3}
          maxLength={30}
          required
          {...errorProps("username")}
        />
        {fieldError("username")}
      </div>

      <div className="register-field">
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          name="email"
          autoComplete="email"
          type="email"
          placeholder="you@example.com"
          defaultValue={state.values?.email}
          required
          {...errorProps("email")}
        />
        {fieldError("email")}
      </div>

      <div className="register-field">
        <label htmlFor="password">Password</label>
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
        <label htmlFor="confirmPassword">Confirm password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          autoComplete="new-password"
          type="password"
          placeholder="Enter your password again"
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
        {pending ? "Creating account…" : "Create account"}
      </button>

      <p className="register-login">
        Already have an account? <Link href="/">Sign in</Link>
      </p>
    </form>
  );
}
