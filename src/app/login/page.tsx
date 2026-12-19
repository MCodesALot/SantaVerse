
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAmplifyClient } from "@/amplify-config";

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

      router.replace("/dashboard");
    } catch {
      setError(
        "Something went wrong while logging in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fffaf2] px-6 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#eadbd1] bg-white p-8 shadow-lg">

        <Link href="/" className="text-sm text-[#a64b43] hover:underline">
          ← Back to home
        </Link>

        <div className="mt-8 text-center">
          <div className="text-5xl">🎁</div>

          <h1 className="mt-5 text-3xl font-bold text-[#401c27]">
            Welcome back!
          </h1>

          <p className="mt-2 text-[#765b5b]">
            Your Secret Santa surprises await.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-[#401c27]"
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
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-[#401c27]"
            >
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#762d3e] py-3 font-semibold text-white hover:bg-[#5d2030] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#765b5b]">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[#a64b43] hover:underline"
          >
            Sign up
          </Link>
        </p>

      </div>
    </main>
  );
}
