import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser, UnauthorizedError } from "@/lib/server/auth";

export default function Home() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fffaf2] text-[#401c27]">
          <nav className="flex items-center justify-between px-8 py-6">
            <h1 className="text-2xl font-bold">
              🎅 Secret Santa, Sorted.
            </h1>
          </nav>
          <section className="mx-auto flex max-w-6xl justify-center px-6 py-24">
            <p className="text-sm text-[#765b5b]">
              Loading SantaVerse...
            </p>
          </section>
        </main>
      }
    >
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  let isAuthenticated = false;

  try {
    await getCurrentUser();
    isAuthenticated = true;
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      isAuthenticated = false;
    } else {
      throw error;
    }
  }

  return (
    <main className="min-h-screen bg-[#fffaf2] text-[#401c27]">
      <nav className="flex items-center justify-between px-8 py-6">
        <h1 className="text-2xl font-bold">
          🎅 Secret Santa, Sorted.
        </h1>

        <div className="flex items-center gap-6">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="rounded-full bg-[#762d3e] px-6 py-3 font-semibold text-white hover:bg-[#5d2030]"
            >
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="font-medium hover:text-red-700">
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-[#762d3e] px-6 py-3 text-white hover:bg-[#5d2030]"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>

      <section className="mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center">
        <p className="mb-6 rounded-full bg-[#f4e5d9] px-5 py-2 text-sm font-semibold">
          ✨ Make gifting magical, wherever you are
        </p>

        <h2 className="max-w-4xl text-5xl font-extrabold leading-tight md:text-7xl">
          Secret Santa,
          <span className="block text-[#a64b43]">
            minus the chaos.
          </span>
        </h2>

        <p className="mt-7 max-w-2xl text-lg leading-8 text-[#765b5b]">
          Bring your friends together, create wishlists,
          draw names and spread some Christmas magic.
          We handle the planning. You handle the surprises.
        </p>

        <div className="mt-10 flex flex-wrap justify-center gap-4">
          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className="rounded-full bg-[#762d3e] px-8 py-4 font-semibold text-white shadow-lg hover:bg-[#5d2030]"
            >
              Go to your Dashboard →
            </Link>
          ) : (
            <>
              <Link
                href="/signup"
                className="rounded-full bg-[#762d3e] px-8 py-4 font-semibold text-white shadow-lg hover:bg-[#5d2030]"
              >
                Create your exchange →
              </Link>
              <Link
                href="/join"
                className="rounded-full border border-[#762d3e] px-8 py-4 font-semibold hover:bg-[#f4e5d9]"
              >
                Join an exchange
              </Link>
            </>
          )}
        </div>

        <div className="mt-20 grid w-full gap-6 text-left md:grid-cols-3">
          <Feature
            icon="🎄"
            title="Create your exchange"
            description="Set your budget, invite friends and bring everyone together."
          />
          <Feature
            icon="🎁"
            title="Make a wishlist"
            description="Share gift ideas so your Secret Santa knows what you love."
          />
          <Feature
            icon="🎉"
            title="Reveal the surprise"
            description="Get your assignment privately and keep the magic alive."
          />
        </div>
      </section>

      <footer className="border-t border-[#eadbd1] py-8 text-center text-sm text-[#876d68]">
        Made with 🎄 and a little Christmas magic.
      </footer>
    </main>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-[#eadbd1] bg-white p-7 shadow-sm">
      <div className="mb-4 text-4xl">{icon}</div>
      <h3 className="mb-3 text-xl font-bold">{title}</h3>
      <p className="leading-7 text-[#765b5b]">{description}</p>
    </div>
  );
}