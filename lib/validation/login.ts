import { z } from "zod";

// Only checks that something was typed. Supabase decides if it's correct.
export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or username."),
  password: z.string().min(1, "Enter your password."),
});
