import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Sign-up and password-reset emails link here. Verifying the one-time token
// stores the login session in cookies, which signs the user in.
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  // "email" is a sign-up link; "recovery" is a password-reset link. Each
  // goes to a fixed page, never one named in the URL.
  if (tokenHash && (type === "email" || type === "recovery")) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) redirect(type === "email" ? "/" : "/reset-password");
    console.error("Email verification failed:", error.code, error.message);
  }

  redirect("/auth/error");
}
