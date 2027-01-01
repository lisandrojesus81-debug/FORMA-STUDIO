type CheckEmailPageProps = {
  searchParams: Promise<{
    email?: string;
  }>;
};
export const instant = false;
export default async function CheckEmailPage({
  searchParams,
}: CheckEmailPageProps) {
  const { email } = await searchParams;

  return (
    <main className="forma-auth-page">
      <section className="forma-auth-card">
        <p className="forma-eyebrow">FORMA STUDIO</p>

        <h1>
          Check your
          <br />
          inbox.
        </h1>

        <p className="forma-auth-intro">
          We've sent a confirmation link to:
        </p>

        {email && <p>{email}</p>}

        <p className="forma-auth-intro">
          Open the email and follow the link to confirm your account.
        </p>

        <a href="/login">Back to login</a>
      </section>
    </main>
  );
}