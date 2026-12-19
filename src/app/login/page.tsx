
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getAmplifyClient } from "@/amplify-config";

function LoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const next = searchParams.get("next");
  const redirectTo =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await getAmplifyClient().auth.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        setError("Invalid email or password. Please try again.");
        return;
      }

      if (result.data.twoFactorRedirect) {
        setError(
          "Your account requires two-factor authentication. This step is not supported yet."
        );
        return;
      }

      if (!result.data.session) {
        setError("Login could not be completed. Please try again.");
        return;
      }

      router.replace(redirectTo);
    } catch {
      setError(
        "Something went wrong while logging in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="festive-background min-h-screen">
      <header className="border-b border-border bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-bold text-burgundy"
          >
            <span>🎅</span>
            SantaVerse
          </Link>

          <Link
            href="/"
            className="text-sm font-semibold text-muted transition hover:text-burgundy"
          >
            ← Back to home
          </Link>
        </div>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-150px)] max-w-6xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-2 lg:gap-12">
        {/* Festive welcome panel */}
        <div className="relative hidden min-h-[580px] flex-col justify-center overflow-hidden rounded-[32px] bg-pine p-12 text-white lg:flex">
          <div
            aria-hidden="true"
            className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10"
          />

          <div
            aria-hidden="true"
            className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full border border-white/10"
          />

          <div className="relative z-10">
            <span className="inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-amber-200">
              ✨ The season of giving
            </span>

            <div aria-hidden="true" className="my-8 text-8xl">
              🎄
            </div>

            <h1 className="text-5xl font-bold leading-tight">
              A little mystery.
              <br />
              A lot of magic.
            </h1>

            <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/80">
              Bring your favourite people together, exchange
              thoughtful gifts and make unforgettable Christmas
              memories.
            </p>

            <div className="mt-10 space-y-4 text-sm text-white/90">
              <p>🎁 Create and join festive gift exchanges</p>
              <p>💝 Share your Christmas wishlist</p>
              <p>🎅 Discover your Secret Santa recipient</p>
            </div>
          </div>
        </div>

        {/* Login card */}
        <div className="festive-card fade-up mx-auto w-full max-w-lg p-6 sm:p-10">
          <div className="text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-amber-50 text-4xl"
            >
              🎅
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-pine">
              Welcome to SantaVerse
            </p>

            <h2 className="mt-3 text-3xl font-bold text-burgundy sm:text-4xl">
              Welcome back!
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Log in to continue your Secret Santa adventure.
            </p>
          </div>

          <form
            onSubmit={handleLogin}
            className="mt-8 space-y-5"
            aria-busy={loading}
          >
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold"
              >
                Email address
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                disabled={loading}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 outline-none transition focus:border-burgundy"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  disabled={loading}
                  className="w-full rounded-xl border border-border bg-white py-3 pl-4 pr-20 outline-none transition focus:border-burgundy"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  aria-pressed={showPassword}
                  disabled={loading}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-burgundy"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-burgundy px-5 py-4 font-semibold text-white transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}

              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted">NEW HERE?</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Link
            href={`/signup?next=${encodeURIComponent(redirectTo)}`}
            className="block w-full rounded-xl border border-burgundy px-5 py-3 text-center font-semibold text-burgundy transition hover:bg-burgundy hover:text-white"
          >
            Create an account
          </Link>

          <p className="mt-7 text-center text-xs leading-relaxed text-muted">
            Made for joyful surprises and meaningful connections.
            🎄
          </p>
        </div>
      </section>

      <footer className="px-5 py-5 text-center text-sm text-muted">
        Made with Christmas magic · SantaVerse
      </footer>
    </main>
  );
}

export default function Login() {
  return (
    <Suspense
      fallback={
        <main className="festive-background flex min-h-screen items-center justify-center">
          <p className="text-sm font-medium text-burgundy">
            Loading SantaVerse...
          </p>
        </main>
      }
    >
      <LoginContent />
    </Suspense>
  );
}
