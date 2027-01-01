"use client";

import { useEffect, useState } from "react";

export default function ConfirmEmailPage() {
  const [message, setMessage] = useState(
    "Verifying your email address..."
  );

  useEffect(() => {
    async function confirmEmail() {
      const params = new URLSearchParams(
        window.location.hash.substring(1)
      );

      const accessToken = params.get("access_token");
      const refreshToken = params.get("refresh_token");
      const error = params.get("error_description");

      if (error || !accessToken || !refreshToken) {
        window.location.replace("/email-confirmed?status=error");
        return;
      }

      try {
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            access_token: accessToken,
            refresh_token: refreshToken,
          }),
        });

        if (!response.ok) {
          throw new Error("Session could not be created.");
        }

        window.location.replace("/email-confirmed");
      } catch {
        setMessage(
          "We couldn't verify your email. Please try again."
        );
      }
    }

    confirmEmail();
  }, []);

  return (
    <main className="forma-auth-page">
      <section className="forma-auth-card">
        <p className="forma-eyebrow">FORMA STUDIO</p>
        <h1>
          Confirming
          <br />
          your email.
        </h1>
        <p className="forma-auth-intro" role="status">
          {message}
        </p>
      </section>
    </main>
  );
}