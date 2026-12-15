"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { resetPasswordSchema } from "@/lib/validation/password-reset";

export type ResetPasswordState = {
  errors?: { password?: string[]; confirmPassword?: string[] };
  formError?: string;
  // The reset link's sign-in is gone, so a new link is needed.
  expired?: boolean;
};

export async function resetPassword(
  _previous: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { errors: z.flattenError(parsed.error).fieldErrors };
  }

  // The reset link signed the user in; without that session there's no
  // account to change.
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return { expired: true };

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });

  if (error) {
    if (error.code === "same_password") {
      return {
        errors: {
          password: ["Choose a password different from your current one."],
        },
      };
    }
    if (error.code === "weak_password") {
      return { errors: { password: [error.message] } };
    }
    console.error("Password update failed:", error.code, error.message);
    return { formError: "Something went wrong. Please try again." };
  }

  redirect("/");
}
