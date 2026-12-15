"use server";

import { z } from "zod";
import { getSportsAndTeams } from "@/lib/favorites";
import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation/register";

type Field =
  | "username"
  | "email"
  | "password"
  | "confirmPassword"
  | "avatar"
  | "favoriteSports"
  | "favoriteTeams";

export type RegisterState = {
  errors?: Partial<Record<Field, string[]>>;
  formError?: string;
  // Sent back so the form keeps what was typed. Passwords are never sent back.
  values?: {
    username: string;
    email: string;
    avatar: string;
    favoriteSports: string[];
    favoriteTeams: string[];
  };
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
    favoriteSports: formData.getAll("favoriteSports").map(String),
    favoriteTeams: formData.getAll("favoriteTeams").map(String),
  };
  const values = {
    username: input.username,
    email: input.email,
    avatar: input.avatar,
    favoriteSports: input.favoriteSports,
    favoriteTeams: input.favoriteTeams,
  };

  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors, values };
  }
  const { username, email, password, avatar, favoriteSports, favoriteTeams } =
    parsed.data;

  try {
    const { sports, teams } = await getSportsAndTeams();
    const known = new Set([...sports, ...teams].map((item) => item.id));
    if (![...favoriteSports, ...favoriteTeams].every((id) => known.has(id))) {
      return {
        formError: "Some of your favorites aren't available. Please choose again.",
        values,
      };
    }
  } catch (error) {
    console.error(error);
    return { formError: GENERIC_ERROR, values };
  }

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
    options: {
      data: {
        username,
        avatar,
        favorite_sports: favoriteSports,
        favorite_teams: favoriteTeams,
      },
    },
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
