
import Link from "next/link";
export const instant = false;
export default async function EmailConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const hasError = params.status === "error";

  return (
    <main className="forma-auth-page">
      <Link href="/" className="forma-wordmark">
        FORMA<span>.</span>
      </Link>

      <section className="forma-auth-card">
        <p className="forma-eyebrow">
          {hasError ? "EMAIL VERIFICATION" : "WELCOME TO FORMA"}
        </p>

        <h1>
          {hasError ? (
            <>Verification<br />unsuccessful.</>
          ) : (
            <>Email<br />confirmed.</>
          )}
        </h1>

        <p className="forma-auth-intro">
          {hasError
            ? "This confirmation link may have expired or already been used. You can try signing in or request a new confirmation email."
            : "Your email address has been successfully verified. Your FORMA Workspace is ready for you."}
        </p>

        <Link href="/login" className="forma-primary-button">
          {hasError ? "Return to sign in" : "Continue to sign in"}
          <span>↗</span>
        </Link>
      </section>

      <p className="forma-auth-foot">
        FORMA STUDIO · DIGITAL CREATIVE PARTNER
      </p>
    </main>
  );
}
