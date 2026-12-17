import { io } from "next/cache";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import type { AvatarId } from "@/lib/avatars";
import { escapeLike } from "@/lib/escape-like";
import { usernameFromUrl } from "@/lib/profile-url";
import { createClient } from "@/lib/supabase/server";
import { BioForm } from "./bio-form";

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
      "id, username, avatar, bio, created_at, profile_favorite_sports(sports(name)), profile_favorite_teams(teams(league, name))",
    )
    .ilike("username", escapeLike(name))
    .maybeSingle<{
      id: string;
      username: string;
      bio: string;
      avatar: AvatarId;
      created_at: string;
      // Each favorite points at one sport or team, so the join is an object, not a list.
      profile_favorite_sports: { sports: { name: string } }[];
      profile_favorite_teams: { teams: { league: string; name: string } }[];
    }>();
  if (error) throw new Error(`Profile lookup failed: ${error.message}`);
  if (!profile) notFound();

  const sports = profile.profile_favorite_sports.map((f) => f.sports.name).sort();
  const teams = profile.profile_favorite_teams
    .map((f) => `${f.teams.name} (${f.teams.league})`)
    .sort();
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
      {profile.id === viewerId && <BioForm bio={profile.bio} />}

      <h2>Favorite sports</h2>
      <Favorites items={sports} />

      <h2>Favorite teams</h2>
      <Favorites items={teams} />
    </section>
  );
}

function Favorites({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="register-description">None yet.</p>;
  return (
    <ul className="chip-grid">
      {items.map((item) => (
        <li key={item} className="chip">
          {item}
        </li>
      ))}
    </ul>
  );
}
