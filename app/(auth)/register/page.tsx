import Link from "next/link";
import { getSportsAndTeams } from "@/lib/favorites";
import { RegisterForm } from "./register-form";

export default async function RegisterPage() {
  const { sports, teams } = await getSportsAndTeams();

  return (
    <main className="register-page">
      <div className="register-container">
        <header className="register-header">
          <Link href="/" className="bs-logo">
            BOX<span>SCORE</span>
          </Link>

          <p>JOIN THE CONVERSATION</p>
        </header>

        <section className="register-content">
          <div className="register-intro">
            <p className="eyebrow">CREATE YOUR ACCOUNT</p>
            <h1>
              Find your people.
              <br />
              Know your sports.
            </h1>
            <p className="register-description">
              Build your profile, rate the games, and make your voice part of
              the conversation.
            </p>
          </div>

          <RegisterForm sports={sports} teams={teams} />
        </section>
      </div>
    </main>
  );
}
