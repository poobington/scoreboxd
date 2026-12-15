"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation/register";

type Field = "username" | "email" | "password" | "confirmPassword" | "avatar";

export type RegisterState = {
  errors?: Partial<Record<Field, string[]>>;
  formError?: string;
  // Sent back so the form keeps what was typed. Passwords are never sent back.
  values?: { username: string; email: string; avatar: string };
  sentTo?: string;
};

const GENERIC_ERROR = "Something went wrong. Please try again.";

export async function register(
  _previous: RegisterState,
  formData: FormData,
): Promise<RegisterState> {
  const input = {
    username: String(formData.get("username") ?? ""),
    email: String(formData.get("email") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
    avatar: String(formData.get("avatar") ?? ""),
  };
  const values = {
    username: input.username,
    email: input.email,
    avatar: input.avatar,
  };

  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const { username, email, password, avatar } = parsed.data;

  const supabase = await createClient();

  const { data: available, error: lookupError } = await supabase.rpc(
    "is_username_available",
    { name: username },
  );
  if (lookupError) {
    console.error("Username check failed:", lookupError.message);
    return { formError: GENERIC_ERROR, values };
  }
  if (!available) {
    return { errors: { username: ["That username is taken."] }, values };
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    // The sign-up trigger copies these into the new profile.
    options: { data: { username, avatar } },
  });

  if (error) {
    if (error.code === "weak_password") {
      return { errors: { password: [error.message] }, values };
    }
    if (error.status === 429) {
      return {
        formError: "Too many sign-up attempts. Please try again later.",
        values,
      };
    }
    // Also reached if someone took the username a moment after our check.
    console.error("Sign-up failed:", error.code, error.message);
    return { formError: GENERIC_ERROR, values };
  }

  // Supabase answers the same way for an email that already has an account,
  // so this message never reveals who is signed up.
  return { sentTo: email };
}
