import Link from "next/link";

export default function AuthErrorPage() {
  return (
    <main className="register-page">
      <div className="register-container">
        <header className="register-header">
          <Link href="/" className="bs-logo">
            BOX<span>SCORE</span>
          </Link>
        </header>

        <section className="register-sent auth-message" role="alert">
          <h2>This link didn&apos;t work</h2>
          <p>
            It may have expired or already been used. If you already clicked
            it once, your email is verified and you can{" "}
            <Link href="/">sign in</Link>. Otherwise,{" "}
            <Link href="/register">sign up again</Link>.
          </p>
        </section>
      </div>
    </main>
  );
}
