"use client";

import Link from "next/link";
import { useActionState, useState, type MouseEvent } from "react";
import { Avatar } from "@/components/avatar";
import { AVATAR_IDS, AVATARS } from "@/lib/avatars";
import type { Sport, Team } from "@/lib/favorites";
import { register, type RegisterState } from "./actions";

const STEP_ONE_FIELDS = ["username", "email", "password", "confirmPassword"];

export function RegisterForm({
  sports,
  teams,
}: {
  sports: Sport[];
  teams: Team[];
}) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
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

  function handleAvatarContinue(event: MouseEvent<HTMLButtonElement>) {
    const firstAvatar = event.currentTarget.form!.querySelector<HTMLInputElement>(
      'input[name="avatar"]',
    )!;
    // A required radio group is valid once any option is picked.
    if (firstAvatar.reportValidity()) setStep(3);
  }

  const leagues = [...new Set(teams.map((team) => team.league))];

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
      <p className="eyebrow register-step">STEP {step} OF 3</p>

      {/* Steps are hidden, not removed, so every step's values are submitted. */}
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

      <div className="register-form" hidden={step !== 2}>
        <fieldset className="register-fieldset">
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

        <div className="register-actions">
          <button
            type="button"
            className="register-back"
            onClick={() => setStep(1)}
          >
            Back
          </button>
          <button
            type="button"
            className="register-submit"
            onClick={handleAvatarContinue}
          >
            Continue
          </button>
        </div>
      </div>

      <div className="register-form" hidden={step !== 3}>
        <fieldset className="register-fieldset">
          <legend>Favorite sports (optional)</legend>
          <div className="chip-grid">
            {sports.map((sport) => (
              <label key={sport.id} className="chip">
                <input
                  type="checkbox"
                  name="favoriteSports"
                  value={sport.id}
                  defaultChecked={state.values?.favoriteSports.includes(sport.id)}
                />
                {sport.name}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="register-fieldset">
          <legend>Favorite teams (optional)</legend>
          {leagues.map((league) => (
            <details key={league} className="league-group">
              <summary>{league}</summary>
              <div className="chip-grid">
                {teams
                  .filter((team) => team.league === league)
                  .map((team) => (
                    <label key={team.id} className="chip">
                      <input
                        type="checkbox"
                        name="favoriteTeams"
                        value={team.id}
                        defaultChecked={state.values?.favoriteTeams.includes(
                          team.id,
                        )}
                      />
                      {team.name}
                    </label>
                  ))}
              </div>
            </details>
          ))}
        </fieldset>

        <div className="register-actions">
          <button
            type="button"
            className="register-back"
            onClick={() => setStep(2)}
          >
            Back
          </button>
          <button type="submit" className="register-submit" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </button>
        </div>
      </div>

      {state.formError && (
        <p className="register-error" role="alert">
          {state.formError}
        </p>
      )}

      <p className="register-login">
        Already have an account? <Link href="/">Sign in</Link>
      </p>
    </form>
  );
}
