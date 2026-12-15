import { redirect } from "next/navigation";
import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

// The sign-up email links here. Verifying the one-time token confirms the
// email and stores the login session in cookies, which signs the user in.
export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const type = request.nextUrl.searchParams.get("type");

  // Only sign-up links for now; password reset will add "recovery".
  if (tokenHash && type === "email") {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) redirect("/");
    console.error("Email verification failed:", error.code, error.message);
  }

  redirect("/auth/error");
}
