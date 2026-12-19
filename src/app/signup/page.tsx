
"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { getAmplifyClient } from "@/amplify-config";

function SignupContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const next = searchParams.get("next");
  const redirectTo =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await getAmplifyClient().auth.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (result.error) {
        console.error("SantaVerse signup failed:", result.error);

        setError(
          "Unable to create your account. Please check your details and try again."
        );
        return;
      }

      if (result.data.session) {
        router.replace(redirectTo);
        return;
      }

      setMessage(
        "Your account registration was submitted. Please check your email if verification is required, or log in."
      );
    } catch (error) {
      console.error("SantaVerse signup exception:", error);

      setError(
        "Something went wrong while creating your account. Please try again."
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
        <div className="relative hidden min-h-[680px] flex-col justify-center overflow-hidden rounded-[32px] bg-burgundy p-12 text-white lg:flex">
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
              ✨ Your Christmas adventure begins
            </span>

            <div aria-hidden="true" className="my-8 text-8xl">
              🎄
            </div>

            <h2 className="text-5xl font-bold leading-tight">
              Make this Christmas
              <br />
              unforgettable.
            </h2>

            <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/80">
              Gather your favourite people, spread a little
              kindness and discover the joy of giving with
              SantaVerse.
            </p>

            <div className="mt-10 space-y-6">
              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl"
                >
                  🎁
                </span>

                <div>
                  <p className="font-semibold">
                    Create or join an exchange
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    Celebrate with friends, family and colleagues.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl"
                >
                  💌
                </span>

                <div>
                  <p className="font-semibold">
                    Share your wishlist
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    Make thoughtful gifting a little easier.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/10 text-2xl"
                >
                  🎅
                </span>

                <div>
                  <p className="font-semibold">
                    Unwrap the mystery
                  </p>
                  <p className="mt-1 text-sm text-white/70">
                    Discover your Secret Santa recipient.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Signup card */}
        <div className="festive-card fade-up mx-auto w-full max-w-lg p-6 sm:p-10">
          <div className="text-center">
            <div
              aria-hidden="true"
              className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-green-50 text-4xl"
            >
              🎄
            </div>

            <p className="mt-5 text-xs font-bold uppercase tracking-widest text-pine">
              Join SantaVerse
            </p>

            <h1 className="mt-3 text-3xl font-bold text-burgundy sm:text-4xl">
              Join the magic!
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              Create your account and start spreading Christmas cheer.
            </p>
          </div>

          <form
            onSubmit={handleSignup}
            className="mt-8 space-y-5"
            aria-busy={loading}
          >
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold"
              >
                Full name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                autoComplete="name"
                required
                disabled={loading}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 outline-none transition focus:border-burgundy"
              />
            </div>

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
                  placeholder="Create a password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  disabled={loading}
                  aria-describedby="password-hint"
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

              <p
                id="password-hint"
                className="mt-2 text-xs text-muted"
              >
                Use at least 8 characters.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="break-words rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
              >
                {error}
              </div>
            )}

            {message && (
              <div
                role="status"
                className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-relaxed text-green-800"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-pine px-5 py-4 font-semibold text-white transition hover:bg-[#123b2d] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && (
                <span
                  aria-hidden="true"
                  className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                />
              )}

              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted">
              ALREADY A MEMBER?
            </span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <Link
            href={`/login?next=${encodeURIComponent(redirectTo)}`}
            className="block w-full rounded-xl border border-burgundy px-5 py-3 text-center font-semibold text-burgundy transition hover:bg-burgundy hover:text-white"
          >
            Log in to your account
          </Link>

          <p className="mt-7 text-center text-xs leading-relaxed text-muted">
            A little kindness makes the season brighter. 🎄
          </p>
        </div>
      </section>

      <footer className="px-5 py-5 text-center text-sm text-muted">
        Made with Christmas magic · SantaVerse
      </footer>
    </main>
  );
}

export default function Signup() {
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
      <SignupContent />
    </Suspense>
  );
}
