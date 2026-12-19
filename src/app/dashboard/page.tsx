
import Link from "next/link";

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header className="mb-12 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold tracking-tight">
            🎅 SantaVerse
          </Link>

          <Link
            href="/login"
            className="rounded-full border border-[#6f1d2c] px-5 py-2 text-sm font-medium hover:bg-[#6f1d2c] hover:text-white"
          >
            Log out
          </Link>
        </header>

        {/* Welcome */}
        <section className="mb-10">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            Your Secret Santa space
          </p>

          <h1 className="mb-3 text-4xl font-bold md:text-5xl">
            Welcome back! 🎄
          </h1>

          <p className="text-lg text-[#76545a]">
            Ready to spread some Christmas magic?
          </p>
        </section>

        {/* Main Actions */}
        <section className="mb-12 grid gap-6 md:grid-cols-2">
          <Link
            href="/create"
            className="rounded-3xl bg-[#6f1d2c] p-8 text-white shadow-lg transition hover:-translate-y-1"
          >
            <div className="mb-5 text-4xl">🎁</div>
            <h2 className="mb-3 text-2xl font-bold">
              Create an Exchange
            </h2>
            <p className="mb-6 text-sm text-[#f5dfe1]">
              Host your own Secret Santa event and invite your friends.
            </p>
            <span className="font-semibold">Get started →</span>
          </Link>

          <Link
            href="/join"
            className="rounded-3xl border border-[#e5c9c2] bg-white p-8 shadow-sm transition hover:-translate-y-1"
          >
            <div className="mb-5 text-4xl">✉️</div>
            <h2 className="mb-3 text-2xl font-bold">
              Join an Exchange
            </h2>
            <p className="mb-6 text-sm text-[#76545a]">
              Have an invitation code? Join an existing Secret Santa event.
            </p>
            <span className="font-semibold text-[#8b2638]">
              Enter code →
            </span>
          </Link>
        </section>

        {/* Quick Links */}
        <section className="mb-12">
          <h2 className="mb-5 text-2xl font-bold">Your Santa Toolkit</h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Link
              href="/wishlist"
              className="rounded-2xl border border-[#eadbd5] bg-white p-6 transition hover:border-[#a34b56]"
            >
              <div className="mb-3 text-3xl">📝</div>
              <h3 className="mb-2 font-bold">My Wishlist</h3>
              <p className="text-sm text-[#76545a]">
                Share what you&apos;d love to receive.
              </p>
            </Link>

            <Link
              href="/reveal"
              className="rounded-2xl border border-[#eadbd5] bg-white p-6 transition hover:border-[#a34b56]"
            >
              <div className="mb-3 text-3xl">🤫</div>
              <h3 className="mb-2 font-bold">Reveal Assignment</h3>
              <p className="text-sm text-[#76545a]">
                Find out who you&apos;re gifting this Christmas.
              </p>
            </Link>

            <div className="rounded-2xl border border-[#eadbd5] bg-white p-6">
              <div className="mb-3 text-3xl">✨</div>
              <h3 className="mb-2 font-bold">My Exchanges</h3>
              <p className="text-sm text-[#76545a]">
                Your joined and hosted exchanges will appear here.
              </p>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-[#eadbd5] pt-6 text-center text-sm text-[#98777b]">
          Made with ❤️ and a little Christmas magic.
        </footer>
      </div>
    </main>
  );
}
