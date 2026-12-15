"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    login,
    {},
  );

  return (
    <form action={formAction} className="bs-login-form">
      <div className="bs-field">
        <label htmlFor="identifier">Email or username</label>

        <input
          id="identifier"
          name="identifier"
          type="text"
          placeholder="name@example.com"
          autoComplete="username"
          defaultValue={state.identifier}
          required
        />
      </div>

      <div className="bs-field">
        <div className="bs-password-heading">
          <label htmlFor="password">Password</label>

          <Link href="/forgot-password" className="bs-forgot">
            Forgot password?
          </Link>
        </div>

        <input
          id="password"
          name="password"
          type="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />
      </div>

      <button type="submit" className="bs-submit" disabled={pending}>
        <span>{pending ? "Signing in…" : "Sign in"}</span>
        <span className="bs-arrow" aria-hidden="true">
          ↗
        </span>
      </button>

      {state.error && (
        <p className="register-error bs-login-error" role="alert">
          {state.error}
        </p>
      )}
    </form>
  );
}
