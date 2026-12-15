"use server";

import { createClient } from "@/lib/supabase/server";
import { forgotPasswordSchema } from "@/lib/validation/password-reset";

export type ForgotPasswordState = {
  error?: string;
  email?: string;
  sentTo?: string;
};

export async function requestPasswordReset(
  _previous: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const email = String(formData.get("email") ?? "");
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
  );

  if (error) {
    if (error.status === 429) {
      return {
        error: "Too many reset requests. Please wait a minute and try again.",
        email,
      };
    }
    console.error("Password reset request failed:", error.code, error.message);
    return { error: "Something went wrong. Please try again.", email };
  }

  // Supabase answers the same way for an email with no account, so this
  // never reveals who is signed up.
  return { sentTo: parsed.data.email };
}
