import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import type { AvatarId } from "@/lib/avatars";
import { profileUrl } from "@/lib/profile-url";
import { createClient } from "@/lib/supabase/server";
import { logout } from "./actions";
import { LoginForm } from "./login-form";

export default function Home() {
  return (
    <main className="boxscore-page">
      {/* HEADER */}
      <header className="bs-header">
        <Link href="/" className="bs-logo">
          BOX<span>SCORE</span>
        </Link>

        <div className="bs-header-right">
          <span className="status-dot" />
          <span className="header-status">MEMBER ACCESS</span>
          <span className="header-divider" />
          <span className="header-index">BS / 001</span>
        </div>
      </header>

      {/* HERO */}
      <section className="bs-hero">
        <div className="hero-main">
          <div className="hero-copy">
            <h1>
              THE GAME ENDS.
              <span>THE CONVERSATION</span>
              DOESN&apos;T.
            </h1>

            <p>
              Rate games, share your perspective, and compete with fans who know
              their stuff.
            </p>
          </div>

          {/* COURT DETAIL */}
          <div className="hero-art" aria-hidden="true">
            <div className="court-line court-outer" />
            <div className="court-line court-inner" />
            <div className="court-center" />
            <span className="art-caption">BEYOND THE FINAL SCORE</span>
          </div>
        </div>
      </section>

      {/* SIGN IN, or who's signed in. Reads cookies, so it streams in. */}
      <Suspense>
        <Access />
      </Suspense>

      {/* FOOTER */}
      <footer className="bs-footer">
        <div className="footer-pillars">
          <span>RATE</span>
          <span className="footer-separator">/</span>
          <span>COMPETE</span>
          <span className="footer-separator">/</span>
          <span>DEBATE</span>
        </div>
      </footer>
    </main>
  );
}

async function Access() {
  // Supabase reads the clock to check the login hasn't expired, so this part
  // must run on every request, never be prebuilt.
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims.sub;

  if (userId) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("username, avatar")
      .eq("id", userId)
      .single();
    if (error) console.error("Profile lookup failed:", error.message);

    return (
      <section className="bs-access">
        <div className="access-intro bs-welcome">
          {/* The avatar_choice constraint only allows ids from lib/avatars.ts. */}
          {profile && <Avatar id={profile.avatar as AvatarId} size={64} />}
          <div>
            <h2>You&apos;re signed in.</h2>
            <p>
              Welcome back, <strong>{profile?.username}</strong>.
            </p>
            {profile && (
              <Link href={profileUrl(profile.username)}>
                View your profile <span>→</span>
              </Link>
            )}
          </div>
        </div>

        <div className="access-content">
          <form action={logout} className="bs-signout">
            <button type="submit" className="bs-submit">
              <span>Sign out</span>
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="bs-access">
      <div className="access-intro">
        <h2>Sign in to Boxscore.</h2>
        <p>Access your account or create one to get started.</p>
      </div>

      <div className="access-content">
        <LoginForm />

        {/* REGISTRATION */}
        <div className="bs-register">
          <span>New to Boxscore?</span>

          <Link href="/register">
            Create an account <span>→</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
