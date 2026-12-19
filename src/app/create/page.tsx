"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function CreateExchange() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const name = String(formData.get("name") ?? "").trim();
    const budget = Number(formData.get("budget"));
    const wishlistDeadline = String(
      formData.get("wishlistDeadline") ?? ""
    );
    const exchangeDate = String(
      formData.get("exchangeDate") ?? ""
    );

    if (!name) {
      setError("Please enter an exchange name.");
      return;
    }

    if (!Number.isFinite(budget) || budget <= 0) {
      setError("Please enter a valid gift budget.");
      return;
    }

    if (
      wishlistDeadline &&
      exchangeDate &&
      wishlistDeadline > exchangeDate
    ) {
      setError(
        "The wishlist deadline must be before or on the exchange date."
      );
      return;
    }

    setLoading(true);

    try {
      // TODO: Person 1 will connect the createExchange
      // backend operation here.

      setError(
        "Exchange creation is not connected to the backend yet."
      );
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-border bg-white px-4 py-3.5 text-foreground outline-none placeholder:text-muted/60 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10";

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

      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-14">

        {/* PAGE HEADING */}
        <div className="fade-up text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fce8e8] text-4xl">
            🎁
          </div>

          <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            Create a Secret Santa Exchange
          </h1>

          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted">
            Every magical Christmas starts somewhere.
            Bring your favourite people together and
            let the gifting begin!
          </p>
        </div>

        <div className="mt-10 grid items-start gap-7 lg:grid-cols-[2fr_1fr]">

          {/* CREATE EXCHANGE FORM */}
          <section className="festive-card fade-up p-6 sm:p-9">
            <h2 className="text-2xl font-bold">
              Exchange Details
            </h2>

            <p className="mt-2 text-sm text-muted">
              Tell us a little about your celebration.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-6"
              aria-busy={loading}
            >

              {/* EXCHANGE NAME */}
              <div>
                <label
                  htmlFor="name"
                  className="text-sm font-semibold"
                >
                  Exchange Name *
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="e.g. Christmas with the Squad"
                  required
                  maxLength={100}
                  className={inputClass}
                />
              </div>

              {/* DESCRIPTION */}
              <div>
                <label
                  htmlFor="description"
                  className="text-sm font-semibold"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={4}
                  maxLength={500}
                  placeholder="Add a festive message for your participants..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-2 text-xs text-muted">
                  Optional — make your exchange feel personal.
                </p>
              </div>

              {/* BUDGET */}
              <div>
                <label
                  htmlFor="budget"
                  className="text-sm font-semibold"
                >
                  Gift Budget (₹) *
                </label>

                <input
                  id="budget"
                  name="budget"
                  type="number"
                  min="1"
                  step="0.01"
                  placeholder="e.g. 500"
                  required
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-muted">
                  Set a comfortable gift budget for everyone.
                </p>
              </div>

              {/* DATES */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="wishlistDeadline"
                    className="text-sm font-semibold"
                  >
                    Wishlist Deadline
                  </label>

                  <input
                    id="wishlistDeadline"
                    name="wishlistDeadline"
                    type="date"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="exchangeDate"
                    className="text-sm font-semibold"
                  >
                    Gift Exchange Date
                  </label>

                  <input
                    id="exchangeDate"
                    name="exchangeDate"
                    type="date"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* ERROR MESSAGE */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {/* ACTION BUTTONS */}
              <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">

                <button
                  type="submit"
                  disabled={loading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-burgundy px-6 py-4 font-semibold text-white hover:bg-burgundy-dark"
                >
                  {loading
                    ? "Creating Exchange..."
                    : "🎁 Create Exchange"}
                </button>

                <Link
                  href="/dashboard"
                  className="rounded-xl border border-border px-6 py-4 text-center font-semibold text-burgundy hover:bg-cream"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </section>

          {/* HOW IT WORKS */}
          <aside className="space-y-6">
            <section className="rounded-3xl bg-pine p-7 text-white">
              <span className="text-4xl">🎄</span>

              <h2 className="mt-4 text-xl font-bold">
                How it works
              </h2>

              <div className="mt-7 space-y-6">

                <div className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-bold">
                    1
                  </span>

                  <div>
                    <h3 className="font-semibold">
                      Create your exchange
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Choose a name, budget and important dates.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-bold">
                    2
                  </span>

                  <div>
                    <h3 className="font-semibold">
                      Invite your friends
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Share your unique invitation code.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-bold">
                    3
                  </span>

                  <div>
                    <h3 className="font-semibold">
                      Complete wishlists
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Everyone shares their gift preferences.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 font-bold">
                    4
                  </span>

                  <div>
                    <h3 className="font-semibold">
                      Reveal the magic
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Discover who you will surprise this Christmas.
                    </p>
                  </div>
                </div>

              </div>
            </section>

            {/* FESTIVE TIP */}
            <section className="festive-card p-6">
              <span className="text-3xl">✨</span>

              <h3 className="mt-3 font-bold">
                Santa&apos;s little tip
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                A thoughtful gift doesn&apos;t need to be
                expensive. Choose a budget that makes
                everyone feel included!
              </p>
            </section>
          </aside>
        </div>

        <footer className="mt-12 text-center text-sm text-muted">
          Made with ❤️ and a little Christmas magic.
        </footer>
      </div>
    </main>
  );
}