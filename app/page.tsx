import Link from "next/link";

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

      {/* SIGN IN */}
      <section className="bs-access">
        <div className="access-intro">
          <h2>Sign in to Boxscore.</h2>
          <p>Access your account or create one to get started.</p>
        </div>

        <div className="access-content">
          <form className="bs-login-form">
            <div className="bs-field">
              <label htmlFor="email">Email address</label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="bs-field">
              <div className="bs-password-heading">
                <label htmlFor="password">Password</label>

                <button type="button" className="bs-forgot">
                  Forgot password?
                </button>
              </div>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="bs-submit">
              <span>Sign in</span>
              <span className="bs-arrow" aria-hidden="true">
                ↗
              </span>
            </button>
          </form>

          {/* REGISTRATION */}
          <div className="bs-register">
            <span>New to Boxscore?</span>

            <Link href="/register">
              Create an account <span>→</span>
            </Link>
          </div>
        </div>
      </section>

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
