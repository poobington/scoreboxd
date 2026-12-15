import Link from "next/link";
import { ResetPasswordForm } from "./reset-password-form";

export default function ResetPasswordPage() {
  return (
    <main className="register-page">
      <div className="register-container">
        <header className="register-header">
          <Link href="/" className="bs-logo">
            BOX<span>SCORE</span>
          </Link>
        </header>

        <section className="register-content">
          <div className="register-intro">
            <p className="eyebrow">RESET PASSWORD</p>
            <h1>Choose a new password.</h1>
            <p className="register-description">
              After you save it, you&apos;ll be signed in.
            </p>
          </div>

          <ResetPasswordForm />
        </section>
      </div>
    </main>
  );
}
