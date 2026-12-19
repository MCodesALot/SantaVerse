import Link from "next/link";

export default function JoinExchange() {
  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            You&apos;re invited!
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Join an Exchange 🎁
          </h1>

          <p className="text-[#76545a]">
            Enter your invitation code or open the invitation link
            shared by your Secret Santa organizer.
          </p>
        </section>

        <div className="space-y-6">
          {/* Invitation Code */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <div className="mb-5 text-4xl">🔑</div>

            <h2 className="mb-2 text-2xl font-bold">
              Join with an Invitation Code
            </h2>

            <p className="mb-6 text-sm text-[#76545a]">
              Got a code from your organizer? Enter it below.
            </p>

            <form className="space-y-4">
              <div>
                <label
                  htmlFor="inviteCode"
                  className="mb-2 block text-sm font-semibold"
                >
                  Invitation Code
                </label>

                <input
                  id="inviteCode"
                  type="text"
                  placeholder="e.g. SANTA2026"
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-4 uppercase tracking-widest outline-none focus:border-[#8b2638]"
                />
              </div>

              <button
                type="button"
                className="w-full rounded-xl bg-[#6f1d2c] px-6 py-4 font-semibold text-white transition hover:bg-[#8b2638]"
              >
                Find My Exchange →
              </button>
            </form>
          </section>

          {/* Invitation Link */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <div className="mb-5 text-4xl">🔗</div>

            <h2 className="mb-2 text-2xl font-bold">
              Have an Invitation Link?
            </h2>

            <p className="mb-5 text-sm text-[#76545a]">
              If someone shared a direct invitation link with you,
              simply open it to view the exchange details and join.
            </p>

            <div className="rounded-xl bg-[#fff8f0] p-4 text-sm text-[#76545a]">
              <p className="font-semibold text-[#6f1d2c]">
                How it works
              </p>
              <p className="mt-2">
                1. Open the link shared by your organizer.
              </p>
              <p className="mt-1">
                2. Sign in or create your SantaVerse account.
              </p>
              <p className="mt-1">
                3. Review the exchange and confirm your participation.
              </p>
            </div>
          </section>

          {/* Help */}
          <div className="text-center text-sm text-[#76545a]">
            Don&apos;t have an invitation yet? Ask your organizer to
            share one with you.
          </div>
        </div>
      </div>
    </main>
  );
}
