import Link from "next/link";
import { RegisterForm } from "./register-form";

export default function RegisterPage() {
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

          <RegisterForm />
        </section>
      </div>
    </main>
  );
}
