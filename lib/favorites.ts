import { createClient } from "@supabase/supabase-js";
import { cacheLife } from "next/cache";

export type Sport = { id: string; name: string };
export type Team = { id: string; league: string; name: string };

// The sports and teams users can pick as favorites. They only change through
// migrations, so one database read serves everyone for a day.
export async function getSportsAndTeams(): Promise<{
  sports: Sport[];
  teams: Team[];
}> {
  "use cache";
  cacheLife("days");

  // A cookie-free client: this data is public, and cached code can't read cookies.
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
  const [sports, teams] = await Promise.all([
    supabase.from("sports").select("id, name").order("name"),
    supabase.from("teams").select("id, league, name").order("league").order("name"),
  ]);
  if (sports.error || teams.error) {
    throw new Error(
      `Loading sports and teams failed: ${(sports.error ?? teams.error)!.message}`,
    );
  }
  return { sports: sports.data, teams: teams.data };
}
