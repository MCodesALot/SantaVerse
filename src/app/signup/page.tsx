
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getAmplifyClient } from "@/amplify-config";

export default function Signup() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        setError("Unable to create your account. Please check your details and try again.");
        return;
      }

      if (result.data.session) {
        router.replace("/dashboard");
        return;
      }

      setMessage(
        "Your account registration was submitted. Please check your email if verification is required, or log in."
      );
    } catch {
      setError("Something went wrong while creating your account. Please try again.");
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
          <div className="text-5xl">🎄</div>

          <h1 className="mt-5 text-3xl font-bold text-[#401c27]">
            Join the magic!
          </h1>

          <p className="mt-2 text-[#765b5b]">
            Create your SantaVerse account.
          </p>
        </div>

        <form onSubmit={handleSignup} className="mt-8 space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-sm font-semibold text-[#401c27]"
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
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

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
              placeholder="Create a password"
              autoComplete="new-password"
              required
              minLength={8}
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}

          {message && (
            <p role="status" className="text-sm text-green-700">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#762d3e] py-3 font-semibold text-white hover:bg-[#5d2030] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-[#765b5b]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#a64b43] hover:underline"
          >
            Log in
          </Link>
        </p>

      </div>
    </main>
  );
}
