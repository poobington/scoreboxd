"use server";

import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { bioSchema } from "@/lib/validation/bio";

// savedBio is the text as stored, so the form can say "Saved" until it changes.
export type BioState = { error?: string; savedBio?: string };

export async function updateBio(
  _previous: BioState,
  formData: FormData,
): Promise<BioState> {
  const parsed = bioSchema.safeParse(String(formData.get("bio") ?? ""));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const supabase = await createClient();
  // Whose bio to change comes from the login, never from the form.
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub;
  if (!userId) return { error: "Sign in to edit your bio." };

  const { error } = await supabase
    .from("profiles")
    .update({ bio: parsed.data })
    .eq("id", userId);
  if (error) {
    console.error("Bio update failed:", error.message);
    return { error: "Something went wrong. Please try again." };
  }

  // Re-render the profile so the new bio shows.
  refresh();
  return { savedBio: parsed.data };
}
