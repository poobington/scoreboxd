"use client";

import Link from "next/link";
import { useActionState, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/avatar";
import { AVATAR_IDS, AVATARS } from "@/lib/avatars";
import { register, type RegisterState } from "./actions";

const STEP_ONE_FIELDS = ["username", "email", "password", "confirmPassword"];

export function RegisterForm() {
  const [step, setStep] = useState<1 | 2>(1);
  const [state, formAction, pending] = useActionState<RegisterState, FormData>(
    async (previous, formData) => {
      const next = await register(previous, formData);
      // Submitting clears the password fields, and the server may reject a
      // step 1 field (like a taken username), so any error starts at step 1.
      if (!next.sentTo) setStep(1);
      return next;
    },
    {},
  );

  // Uses the browser's built-in checks (required, length, email format) on
  // step 1 before showing step 2. The server still validates everything.
  function handleContinue(event: MouseEvent<HTMLButtonElement>) {
    const form = event.currentTarget.form!;
    const input = (name: string) =>
      form.elements.namedItem(name) as HTMLInputElement;
    const confirm = input("confirmPassword");
    confirm.setCustomValidity(
      confirm.value === input("password").value ? "" : "Passwords don't match.",
    );
    if (STEP_ONE_FIELDS.every((name) => input(name).reportValidity())) {
      setStep(2);
    }
  }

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
      <p className="eyebrow register-step">STEP {step} OF 2</p>

      {/* Hidden, not removed, on step 2 so these values are still submitted. */}
      <div className="register-form" hidden={step !== 1}>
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

        <button
          type="button"
          className="register-submit"
          onClick={handleContinue}
        >
          Continue
        </button>
      </div>

      {step === 2 && (
        <fieldset className="avatar-picker">
          <legend>Choose your avatar</legend>
          <div className="avatar-grid">
            {AVATAR_IDS.map((id) => (
              <label key={id} className="avatar-option">
                <input
                  type="radio"
                  name="avatar"
                  value={id}
                  defaultChecked={state.values?.avatar === id}
                  required
                />
                <Avatar id={id} size={56} />
                <span className="sr-only">{AVATARS[id]}</span>
              </label>
            ))}
          </div>
          {fieldError("avatar")}
        </fieldset>
      )}

      {state.formError && (
        <p className="register-error" role="alert">
          {state.formError}
        </p>
      )}

      {step === 2 && (
        <div className="register-actions">
          <button
            type="button"
            className="register-back"
            onClick={() => setStep(1)}
          >
            Back
          </button>
          <button type="submit" className="register-submit" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </button>
        </div>
      )}

      <p className="register-login">
        Already have an account? <Link href="/">Sign in</Link>
      </p>
    </form>
  );
}
