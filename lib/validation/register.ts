import { z } from "zod";
import { AVATAR_IDS } from "@/lib/avatars";

// Same rules as the profiles table in supabase/migrations; keep them in sync.
const USERNAME_FORMAT = /^[A-Za-z0-9._]+( [A-Za-z0-9._]+)*$/;

// Shared by sign-up and password reset. Supabase rejects passwords over 72 characters.
export const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  .max(72, "Password must be 72 characters or fewer.");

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
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Passwords don't match.",
  });
