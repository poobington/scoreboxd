"use server";

import { refresh } from "next/cache";
import { getSportsAndTeams } from "@/lib/favorites";
import { createClient } from "@/lib/supabase/server";
import { bioSchema } from "@/lib/validation/bio";
import { favoritesSchema } from "@/lib/validation/favorites";

// savedBio is the text as stored, so the form can say "Saved" until it changes.
export type BioState = { error?: string; savedBio?: string };

const GENERIC_ERROR = "Something went wrong. Please try again.";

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
    return { error: GENERIC_ERROR };
  }

  // Re-render the profile so the new bio shows.
  refresh();
  return { savedBio: parsed.data };
}

export type FavoritesState = { error?: string; saved?: boolean };

export async function updateFavorites(
  _previous: FavoritesState,
  formData: FormData,
): Promise<FavoritesState> {
  // The form sends ids in the user's chosen order.
  const parsed = favoritesSchema.safeParse({
    sports: formData.getAll("sports").map(String),
    teams: formData.getAll("teams").map(String),
  });
  if (!parsed.success) return { error: GENERIC_ERROR };
  const { sports, teams } = parsed.data;

  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  if (!auth?.claims.sub) return { error: "Sign in to edit your favorites." };

  // A friendly message for stale or made-up ids. The database's foreign keys
  // would reject them anyway.
  try {
    const available = await getSportsAndTeams();
    const knownSports = new Set(available.sports.map((sport) => sport.id));
    const knownTeams = new Set(available.teams.map((team) => team.id));
    if (
      !sports.every((id) => knownSports.has(id)) ||
      !teams.every((id) => knownTeams.has(id))
    ) {
      return { error: "Some of your favorites aren't available. Please choose again." };
    }
  } catch (error) {
    console.error(error);
    return { error: GENERIC_ERROR };
  }

  // set_favorites only changes the signed-in user's own favorites.
  const { error } = await supabase.rpc("set_favorites", {
    sport_ids: sports,
    team_ids: teams,
  });
  if (error) {
    console.error("Favorites update failed:", error.message);
    return { error: GENERIC_ERROR };
  }

  refresh();
  return { saved: true };
}
