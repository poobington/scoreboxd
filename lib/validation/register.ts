import { z } from "zod";
import { AVATAR_IDS } from "@/lib/avatars";

// Same rules as the profiles table in supabase/migrations; keep them in sync.
export const USERNAME_FORMAT = /^[A-Za-z0-9._]+( [A-Za-z0-9._]+)*$/;

// Shared by sign-up and password reset. Supabase rejects passwords over 72 characters.
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

function unique(ids: string[]) {
  return [...new Set(ids)];
}

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters.")
      .max(30, "Username must be 30 characters or fewer.")
      .regex(
        USERNAME_FORMAT,
        "Use only letters, numbers, periods, underscores, and single spaces.",
      ),
    email: z.string().trim().pipe(z.email("Enter a valid email address.")),
    password: passwordSchema,
    confirmPassword: z.string(),
    avatar: z.enum(AVATAR_IDS, "Choose an avatar."),
    // Optional. Duplicates are dropped; the action checks each id exists.
    // The caps only stop absurdly large requests (there are 124 teams).
    favoriteSports: z.array(z.string()).max(100).transform(unique),
    favoriteTeams: z.array(z.string()).max(500).transform(unique),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords don't match.",
  });
