"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation/login";

export type LoginState = {
  error?: string;
  // Sent back so the form keeps what was typed. The password is never sent back.
  identifier?: string;
};

const GENERIC_ERROR = "Something went wrong. Please try again.";
// One message for an unknown user and a wrong password, so the form never
// reveals which accounts exist.
const WRONG_CREDENTIALS = "Wrong email, username, or password.";

export async function login(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const identifier = String(formData.get("identifier") ?? "");
  const parsed = loginSchema.safeParse({
    identifier,
    password: String(formData.get("password") ?? ""),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message, identifier };
  }
  const { password } = parsed.data;
  let email = parsed.data.identifier;

  // Usernames can't contain "@", so anything without one is a username.
  if (!email.includes("@")) {
    const { data, error } = await createAdminClient().rpc(
      "email_for_username",
      { name: email },
    );
    if (error) {
      console.error("Username lookup failed:", error.message);
      return { error: GENERIC_ERROR, identifier };
    }
    if (!data) return { error: WRONG_CREDENTIALS, identifier };
    email = data;
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: WRONG_CREDENTIALS, identifier };
    }
    if (error.code === "email_not_confirmed") {
      return {
        error: "Confirm your email first. Check your inbox for the link.",
        identifier,
      };
    }
    if (error.status === 429) {
      return {
        error: "Too many sign-in attempts. Please try again later.",
        identifier,
      };
    }
    console.error("Sign-in failed:", error.code, error.message);
    return { error: GENERIC_ERROR, identifier };
  }

  redirect("/");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
