import Link from "next/link";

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

          <form className="register-form">
            <div className="register-field">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                autoComplete="username"
                type="text"
                placeholder="Choose a username"
                maxLength={30}
              />
            </div>

            <div className="register-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                name="email"
                autoComplete="email"
                type="email"
                placeholder="you@example.com"
              />
            </div>

            <div className="register-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                name="password"
                autoComplete="new-password"
                type="password"
                placeholder="Create a password"
              />
            </div>

            <div className="register-field">
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                id="confirm-password"
                name="confirmPassword"
                autoComplete="new-password"
                type="password"
                placeholder="Enter your password again"
              />
            </div>

            <button type="button" className="register-submit">
              Create account
            </button>

            <p className="register-login">
              Already have an account? <Link href="/">Sign in</Link>
            </p>
          </form>
        </section>
      </div>
    </main>
  );
}
