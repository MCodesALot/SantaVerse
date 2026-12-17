
import Link from "next/link";

export default function Signup() {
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

        <form className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#401c27]">
              Full name
            </label>
            <input
              type="text"
              placeholder="Your name"
              required
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#401c27]">
              Email address
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              required
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-[#401c27]">
              Password
            </label>
            <input
              type="password"
              placeholder="Create a password"
              required
              className="w-full rounded-xl border border-[#eadbd1] px-4 py-3 outline-none focus:border-[#a64b43]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#762d3e] py-3 font-semibold text-white hover:bg-[#5d2030]"
          >
            Create account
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
