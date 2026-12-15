import Link from "next/link";
import { ForgotPasswordForm } from "./forgot-password-form";

export default function ForgotPasswordPage() {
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
            <p className="eyebrow">FORGOT PASSWORD</p>
            <h1>Reset your password.</h1>
            <p className="register-description">
              Enter the email you signed up with and we&apos;ll send you a link
              to choose a new password.
            </p>
          </div>

          <ForgotPasswordForm />
        </section>
      </div>
    </main>
  );
}
