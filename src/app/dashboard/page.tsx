
import Link from "next/link";
import { getCurrentUser } from "@/lib/server/auth";
import { getMyExchanges } from "@/app/actions/exchanges";
import SignOutButton from "@/components/sign-out-button";

function formatDate(date: string | null) {
  if (!date) return "Date not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatBudget(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
}

function getStatusLabel(status: string) {
  switch (status) {
    case "open":
      return "Registration Open";
    case "closed":
      return "Registration Closed";
    case "drawn":
      return "Draw Completed";
    default:
      return status;
  }
}

export default async function Dashboard() {
  const user = await getCurrentUser();
  const exchangesResponse = await getMyExchanges({});

  const exchanges = exchangesResponse.success
    ? exchangesResponse.data.exchanges
    : [];

  return (
    <main className="festive-background min-h-screen">
      <header className="border-b border-border bg-white/90">
        <nav className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="text-3xl">🎅</span>
            <span className="text-2xl font-extrabold text-burgundy">
              SantaVerse
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-semibold text-foreground">
                {user.name}
              </p>
              <p className="text-xs text-muted">
                {user.email}
              </p>
            </div>

            <SignOutButton />
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-12">

        {/* Welcome section */}
        <section className="fade-up relative overflow-hidden rounded-3xl bg-burgundy px-7 py-10 text-white sm:px-12 sm:py-14">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full bg-white/5"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 right-24 h-64 w-64 rounded-full bg-white/5"
          />

          <div className="relative flex items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-block rounded-full bg-white/15 px-4 py-2 text-xs font-semibold tracking-widest">
                ✨ THE SEASON OF GIVING
              </span>

              <h1 className="mt-5 text-3xl font-extrabold leading-tight sm:text-5xl">
                Hey, {user.name}!
                <br />
                Welcome to your SantaVerse!
              </h1>

              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
                Bring your favourite people together,
                exchange thoughtful gifts and make this
                Christmas a little more magical.
              </p>
            </div>

            <div
              aria-hidden="true"
              className="hidden text-8xl md:block lg:text-9xl"
            >
              🎄
            </div>
          </div>
        </section>

        {/* Create and join sections */}
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-foreground">
            Get the festivities started
          </h2>

          <p className="mt-2 text-sm text-muted">
            Create your own exchange or join one with friends.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <article className="festive-card fade-up p-7 sm:p-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fce8e8] text-3xl">
                🎄
              </div>

              <h3 className="mt-5 text-2xl font-bold">
                Create an Exchange
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                Become the host of your own Secret Santa.
                Set a gift budget, invite your friends and
                let the Christmas magic begin.
              </p>

              <Link
                href="/create"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-5 py-3.5 font-semibold text-white hover:bg-burgundy-dark sm:w-auto"
              >
                Create Exchange
                <span aria-hidden="true">→</span>
              </Link>
            </article>

            <article className="festive-card fade-up p-7 sm:p-8">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e5f2e9] text-3xl">
                🎁
              </div>

              <h3 className="mt-5 text-2xl font-bold">
                Join an Exchange
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted">
                Received an invitation code?
                Join your friends, create your wishlist
                and get ready for a festive surprise.
              </p>

              <Link
                href="/join"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pine px-5 py-3.5 font-semibold text-white hover:bg-[#123b2d] sm:w-auto"
              >
                Join Exchange
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          </div>
        </section>

        {/* My Exchanges */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold">
            My Exchanges
          </h2>

          <p className="mt-2 text-sm text-muted">
            Keep track of your Secret Santa celebrations.
          </p>

          {!exchangesResponse.success ? (
            <div
              role="alert"
              className="festive-card mt-6 px-6 py-10 text-center"
            >
              <div className="text-5xl">⚠️</div>

              <h3 className="mt-5 text-xl font-bold">
                Couldn&apos;t load your exchanges
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                {exchangesResponse.error.message}
              </p>

              <p className="mt-3 text-xs text-muted">
                Please refresh the page and try again.
              </p>
            </div>
          ) : exchanges.length === 0 ? (
            <div className="festive-card mt-6 px-6 py-14 text-center">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-cream text-5xl">
                🎅
              </div>

              <h3 className="mt-6 text-xl font-bold">
                No exchanges yet!
              </h3>

              <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-muted">
                Your Christmas adventures are waiting.
                Create your first exchange or join one
                using an invitation code.
              </p>

              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/create"
                  className="rounded-xl bg-burgundy px-6 py-3 text-sm font-semibold text-white hover:bg-burgundy-dark"
                >
                  Create Exchange
                </Link>

                <Link
                  href="/join"
                  className="rounded-xl border border-border bg-white px-6 py-3 text-sm font-semibold text-burgundy hover:bg-cream"
                >
                  Join Exchange
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {exchanges.map((exchange) => (
                <article
                  key={exchange.id}
                  className="festive-card p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold text-foreground">
                        {exchange.name}
                      </h3>

                      <p className="mt-2 text-sm text-muted">
                        {exchange.description ||
                          "A little Christmas magic with friends."}
                      </p>
                    </div>

                    <span className="rounded-full bg-[#edf6ef] px-3 py-1.5 text-xs font-semibold text-pine">
                      {exchange.role === "both"
                        ? "Organizer & Participant"
                        : exchange.role === "organizer"
                          ? "Organizer"
                          : "Participant"}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="rounded-xl bg-cream p-4">
                      <p className="text-xs text-muted">
                        Gift Budget
                      </p>

                      <p className="mt-1 font-bold text-burgundy">
                        {formatBudget(
                          exchange.giftBudget,
                          exchange.currency
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl bg-cream p-4">
                      <p className="text-xs text-muted">
                        Participants
                      </p>

                      <p className="mt-1 font-bold text-burgundy">
                        {exchange.participantCount} / {exchange.maxParticipants}
                      </p>
                    </div>

                    <div className="rounded-xl bg-cream p-4">
                      <p className="text-xs text-muted">
                        Exchange Date
                      </p>

                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatDate(exchange.exchangeDate)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-cream p-4">
                      <p className="text-xs text-muted">
                        Registration Deadline
                      </p>

                      <p className="mt-1 text-sm font-semibold text-foreground">
                        {formatDate(exchange.registrationDeadline)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground">
                      {getStatusLabel(exchange.status)}
                    </span>

                    <div className="flex flex-wrap gap-3">
                      {/* Organizer actions */}
                      {exchange.role !== "participant" && (
                        <Link
                          href={`/participants?exchangeId=${encodeURIComponent(exchange.id)}`}
                          className="rounded-xl bg-burgundy px-5 py-2.5 text-sm font-semibold text-white hover:bg-burgundy-dark"
                        >
                          Manage Exchange →
                        </Link>
                      )}

                      {/* Participant actions */}
                      {exchange.role !== "organizer" && (
                        <>
                          <Link
                            href={`/wishlist?exchangeId=${encodeURIComponent(exchange.id)}`}
                            className="rounded-xl border border-burgundy px-5 py-2.5 text-sm font-semibold text-burgundy hover:bg-cream"
                          >
                            Open Wishlist →
                          </Link>

                          {/* Available only after the draw is revealed */}
                          {exchange.revealedAt !== null && (
                            <Link
                              href={`/reveal?exchangeId=${encodeURIComponent(exchange.id)}`}
                              className="rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#123d2e]"
                            >
                              Discover Recipient →
                            </Link>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Closing message */}
        <section className="mt-10 rounded-2xl border border-[#d5e6dc] bg-[#edf6ef] p-6 text-center">
          <p className="text-sm font-medium text-pine sm:text-base">
            ✨ The best gifts are not always under the tree.
            Sometimes, they are the people around it.
          </p>
        </section>

        <footer className="mt-12 border-t border-border py-7 text-center">
          <p className="text-sm text-muted">
            Made with ❤️ and a little Christmas magic.
          </p>

          <p className="mt-2 text-xs text-muted">
            SantaVerse • Secret Santa made special
          </p>
        </footer>
      </div>
    </main>
  );
}
