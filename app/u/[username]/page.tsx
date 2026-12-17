import { io } from "next/cache";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import type { AvatarId } from "@/lib/avatars";
import { escapeLike } from "@/lib/escape-like";
import { getSportsAndTeams } from "@/lib/favorites";
import { usernameFromUrl } from "@/lib/profile-url";
import { createClient } from "@/lib/supabase/server";
import { BioForm } from "./bio-form";
import { FavoriteChips, teamLabel } from "./favorite-chips";
import { FavoritesEditor } from "./favorites-editor";

export default function ProfilePage({ params }: PageProps<"/u/[username]">) {
  return (
    <main className="register-page">
      <div className="register-container">
        <header className="register-header">
          <Link href="/" className="bs-logo">
            BOX<span>SCORE</span>
          </Link>
        </header>

        {/* The username comes from the URL, so the profile loads per request. */}
        <Suspense>
          {params.then(({ username }) => (
            <Profile username={username} />
          ))}
        </Suspense>
      </div>
    </main>
  );
}

async function Profile({ username }: { username: string }) {
  // Supabase reads the clock to check the login hasn't expired.
  await io();
  const supabase = await createClient();

  // PROJECT.md 3.1: signed-out visitors can't see the app.
  const { data: auth } = await supabase.auth.getClaims();
  const viewerId = auth?.claims.sub;
  if (!viewerId) redirect("/");

  const name = usernameFromUrl(username);
  if (!name) notFound();

  // Usernames are unique ignoring case, so /u/nick and /u/Nick are the same page.
  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, username, avatar, bio, created_at, profile_favorite_sports(sport_id, sports(name)), profile_favorite_teams(team_id, teams(league, name))",
    )
    .ilike("username", escapeLike(name))
    // Favorites in the order the user chose.
    .order("position", { referencedTable: "profile_favorite_sports" })
    .order("position", { referencedTable: "profile_favorite_teams" })
    .maybeSingle<{
      id: string;
      username: string;
      bio: string;
      avatar: AvatarId;
      created_at: string;
      // Each favorite points at one sport or team, so the join is an object, not a list.
      profile_favorite_sports: { sport_id: string; sports: { name: string } }[];
      profile_favorite_teams: {
        team_id: string;
        teams: { league: string; name: string };
      }[];
    }>();
  if (error) throw new Error(`Profile lookup failed: ${error.message}`);
  if (!profile) notFound();

  const isOwner = profile.id === viewerId;
  // Everything that can be picked; only the owner's editor needs it. Cached for a day.
  const options = isOwner ? await getSportsAndTeams() : null;
  const joined = new Date(profile.created_at).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

  return (
    <section className="profile">
      <div className="bs-welcome">
        {/* The avatar_choice constraint only allows ids from lib/avatars.ts. */}
        <Avatar id={profile.avatar} size={96} />
        <div>
          <h1>{profile.username}</h1>
          <p className="register-description">Joined {joined}</p>
        </div>
      </div>

      <h2>Bio</h2>
      {profile.bio ? (
        <p className="profile-bio">{profile.bio}</p>
      ) : (
        <p className="register-description">No bio yet.</p>
      )}
      {isOwner && <BioForm bio={profile.bio} />}

      {options ? (
        <FavoritesEditor
          sports={options.sports}
          teams={options.teams}
          mySports={profile.profile_favorite_sports.map((f) => f.sport_id)}
          myTeams={profile.profile_favorite_teams.map((f) => f.team_id)}
        />
      ) : (
        <div className="favorites">
          <h2>Favorite sports</h2>
          <FavoriteChips items={profile.profile_favorite_sports.map((f) => f.sports.name)} />
          <h2>Favorite teams</h2>
          <FavoriteChips items={profile.profile_favorite_teams.map((f) => teamLabel(f.teams))} />
        </div>
      )}
    </section>
  );
}
