"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import type {
  BackendResponse,
  JoinExchangeInput,
  JoinExchangeResult,
} from "@/types/backend";

// Integration point for Person 1.
// Replace this function with the actual backend request.
async function submitJoinExchange(
  input: JoinExchangeInput
): Promise<BackendResponse<JoinExchangeResult>> {
  void input;

  return {
    success: false,
    error: {
      code: "NOT_CONNECTED",
      message:
        "Exchange joining is not connected to the backend yet.",
    },
  };
}

export default function JoinExchange() {
  const [invitationCode, setInvitationCode] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [result, setResult] =
    useState<JoinExchangeResult | null>(null);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const code = invitationCode.trim();
    const name = displayName.trim();

    if (!code) {
      setError("Please enter your invitation code.");
      return;
    }

    if (!name) {
      setError("Please enter your display name.");
      return;
    }

    const input: JoinExchangeInput = {
      invitationCode: code,
      displayName: name,
    };

    setLoading(true);

    try {
      const response = await submitJoinExchange(input);

      if (!response.success) {
        setError(response.error.message);
        return;
      }

      setResult(response.data);
    } catch {
      setError(
        "Something went wrong while joining the exchange. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="festive-background min-h-screen">

      {/* NAVIGATION */}
      <header className="border-b border-border bg-white">
        <nav className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">

          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-xl font-extrabold text-burgundy sm:text-2xl"
          >
            🎅 SantaVerse
          </Link>

          <Link
            href="/dashboard"
            className="text-sm font-semibold text-burgundy hover:underline"
          >
            ← Dashboard
          </Link>

        </nav>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">

        {result ? (
          /* SUCCESS SCREEN */
          <section className="festive-card fade-up mx-auto max-w-2xl p-7 text-center sm:p-12">

            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-green-50 text-5xl">
              🎉
            </div>

            <p className="mt-6 text-xs font-bold uppercase tracking-widest text-pine">
              You are officially part of the magic
            </p>

            <h1 className="mt-3 text-3xl font-extrabold text-burgundy sm:text-4xl">
              You&apos;re In!
            </h1>

            <p className="mt-4 break-words leading-relaxed text-muted">
              Welcome,{" "}
              <strong>{result.participant.displayName}</strong>!
              You have successfully joined the Secret Santa
              exchange.
            </p>

            <div className="mt-8 rounded-2xl border border-border bg-cream p-6">

              <div className="text-4xl">💌</div>

              <h2 className="mt-4 text-xl font-bold text-burgundy">
                Make your wishlist
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                You can optionally share your favourite things,
                interests and gift ideas to help your Secret
                Santa choose something special.
              </p>

            </div>

            <Link
              href={`/wishlist?exchangeId=${encodeURIComponent(result.exchangeId)}`}
              className="mt-8 block rounded-xl bg-pine px-6 py-4 font-semibold text-white transition hover:bg-[#123d2e]"
            >
              📝 Create My Wishlist
            </Link>

            <Link
              href="/dashboard"
              className="mt-3 block rounded-xl border border-border px-6 py-4 font-semibold text-burgundy hover:bg-cream"
            >
              Go to Dashboard
            </Link>

            <p className="mt-6 text-xs text-muted">
              You can complete your wishlist later.
            </p>

          </section>
        ) : (
          <>
            {/* PAGE HEADING */}
            <div className="fade-up text-center">

              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#e4f1e8] text-4xl">
                💌
              </div>

              <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">
                Join a Secret Santa Exchange
              </h1>

              <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted">
                Someone has invited you to spread a little
                Christmas magic! Enter your invitation code
                to join the celebration.
              </p>

            </div>

            <div className="mt-10 grid items-start gap-7 lg:grid-cols-[3fr_2fr]">

              {/* JOIN EXCHANGE FORM */}
              <section className="festive-card fade-up p-6 sm:p-9">

                <div className="text-3xl">🎟️</div>

                <h2 className="mt-4 text-2xl font-bold">
                  Your Invitation
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Enter the unique invitation code shared
                  by your Secret Santa organiser.
                </p>

                <form
                  onSubmit={handleSubmit}
                  className="mt-8 space-y-6"
                  aria-busy={loading}
                >

                  {/* DISPLAY NAME */}
                  <div>
                    <label
                      htmlFor="displayName"
                      className="text-sm font-semibold"
                    >
                      Display Name *
                    </label>

                    <input
                      id="displayName"
                      name="displayName"
                      type="text"
                      value={displayName}
                      onChange={(event) => {
                        setDisplayName(event.target.value);
                        setError("");
                      }}
                      placeholder="Enter your name"
                      autoComplete="nickname"
                      required
                      disabled={loading}
                      className="mt-3 w-full rounded-xl border border-border bg-white px-4 py-3.5 text-foreground outline-none placeholder:text-muted/60 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10"
                    />

                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      This is the name other participants will
                      see in your Secret Santa exchange.
                    </p>
                  </div>

                  {/* INVITATION CODE */}
                  <div>
                    <label
                      htmlFor="invitationCode"
                      className="text-sm font-semibold"
                    >
                      Invitation Code *
                    </label>

                    <input
                      id="invitationCode"
                      name="invitationCode"
                      type="text"
                      value={invitationCode}
                      onChange={(event) => {
                        setInvitationCode(event.target.value);
                        setError("");
                      }}
                      placeholder="Enter your code"
                      autoComplete="off"
                      autoCapitalize="off"
                      spellCheck={false}
                      required
                      disabled={loading}
                      className="mt-3 w-full rounded-xl border border-border bg-cream px-4 py-5 text-center text-xl font-bold tracking-widest text-burgundy outline-none placeholder:text-base placeholder:font-normal placeholder:tracking-normal placeholder:text-muted/60 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10"
                    />

                    <p className="mt-3 text-xs leading-relaxed text-muted">
                      Copy the invitation code exactly as
                      shared by your organiser.
                    </p>
                  </div>

                  {/* ERROR MESSAGE */}
                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  {/* JOIN BUTTON */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-xl bg-pine px-6 py-4 font-semibold text-white transition-colors hover:bg-[#123d2e] disabled:cursor-not-allowed disabled:opacity-60"
                  >

                    {loading && (
                      <span
                        aria-hidden="true"
                        className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                      />
                    )}

                    {loading
                      ? "Joining Exchange..."
                      : "🎄 Join Exchange"}

                  </button>

                  <Link
                    href="/dashboard"
                    className="block w-full rounded-xl border border-border px-6 py-4 text-center font-semibold text-burgundy hover:bg-cream"
                  >
                    Cancel
                  </Link>

                </form>

                {/* NO INVITATION CODE */}
                <div className="mt-8 border-t border-border pt-6 text-center">

                  <p className="text-sm text-muted">
                    Don&apos;t have an invitation code?
                  </p>

                  <Link
                    href="/create"
                    className="mt-2 inline-block text-sm font-bold text-burgundy hover:underline"
                  >
                    Create your own exchange →
                  </Link>

                </div>

              </section>

              {/* INFORMATION PANEL */}
              <aside className="space-y-6">

                <section className="rounded-3xl bg-burgundy p-7 text-white">

                  <span className="text-4xl">🎅</span>

                  <h2 className="mt-4 text-xl font-bold">
                    What happens next?
                  </h2>

                  <div className="mt-7 space-y-6">

                    <div className="flex gap-4">

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl">
                        🎄
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          Join the celebration
                        </h3>

                        <p className="mt-1 text-sm leading-relaxed text-white/80">
                          Become part of your group&apos;s
                          Secret Santa exchange.
                        </p>
                      </div>

                    </div>

                    <div className="flex gap-4">

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl">
                        📝
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          Share your wishlist
                        </h3>

                        <p className="mt-1 text-sm leading-relaxed text-white/80">
                          Optionally give your Secret Santa
                          a few hints about the gifts you
                          would love.
                        </p>
                      </div>

                    </div>

                    <div className="flex gap-4">

                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl">
                        🎁
                      </span>

                      <div>
                        <h3 className="font-semibold">
                          Discover your recipient
                        </h3>

                        <p className="mt-1 text-sm leading-relaxed text-white/80">
                          Once your organiser reveals the draw,
                          find out who you will be gifting.
                        </p>
                      </div>

                    </div>

                  </div>

                </section>

                {/* HELP CARD */}
                <section className="festive-card p-6">

                  <span className="text-3xl">🔒</span>

                  <h3 className="mt-3 font-bold">
                    Keep the magic a secret!
                  </h3>

                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    Remember, the best part of Secret Santa
                    is the surprise. Keep your assigned
                    recipient a secret until gifting day!
                  </p>

                </section>

              </aside>

            </div>
          </>
        )}

        {/* FOOTER */}
        <footer className="mt-12 text-center text-sm text-muted">
          Made with ❤️ and a little Christmas magic.
        </footer>

      </div>

    </main>
  );
}