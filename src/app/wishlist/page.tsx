"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

export default function Wishlist() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const inputClass =
    "mt-2 w-full rounded-xl border border-border bg-white px-4 py-3.5 text-foreground outline-none placeholder:text-muted/60 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10";

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    const formData = new FormData(event.currentTarget);

    const wishes = String(
      formData.get("wishes") ?? ""
    ).trim();

    if (!wishes) {
      setError("Please add at least one gift idea.");
      return;
    }

    setLoading(true);

    try {
      // TODO: Person 1 will connect the
      // saveWishlist backend operation here.
      // Existing wishlist data will be loaded
      // using getMyWishlist.

      setError(
        "Wishlist saving is not connected to the backend yet."
      );
    } finally {
      setLoading(false);
    }
  }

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

          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fff0d5] text-4xl">
            📝
          </div>

          <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            My Christmas Wishlist
          </h1>

          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted">
            Help your Secret Santa find the perfect gift.
            Share your wishes, favourite things and a
            little about yourself!
          </p>

        </div>

        <div className="mt-10 grid items-start gap-7 lg:grid-cols-[2fr_1fr]">

          {/* WISHLIST FORM */}
          <section className="festive-card fade-up p-6 sm:p-9">

            <h2 className="text-2xl font-bold">
              Dear Secret Santa... 💌
            </h2>

            <p className="mt-2 text-sm text-muted">
              Give your Santa a few helpful hints.
            </p>

            <form
              onSubmit={handleSubmit}
              aria-busy={loading}
              className="mt-8 space-y-6"
            >

              {/* GIFT IDEAS */}
              <div>
                <label
                  htmlFor="wishes"
                  className="text-sm font-semibold"
                >
                  🎁 What would you love to receive? *
                </label>

                <textarea
                  id="wishes"
                  name="wishes"
                  rows={5}
                  required
                  placeholder="Books, chocolates, cute stationery, a cosy hoodie..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-2 text-xs text-muted">
                  Add a few gift ideas so your Santa
                  has options to choose from.
                </p>
              </div>

              {/* INTERESTS */}
              <div>
                <label
                  htmlFor="interests"
                  className="text-sm font-semibold"
                >
                  ❤️ Hobbies and interests
                </label>

                <textarea
                  id="interests"
                  name="interests"
                  rows={3}
                  placeholder="Gaming, music, painting, reading, photography..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* FAVOURITES */}
              <div>
                <label
                  htmlFor="favourites"
                  className="text-sm font-semibold"
                >
                  ⭐ Favourite things
                </label>

                <textarea
                  id="favourites"
                  name="favourites"
                  rows={3}
                  placeholder="Favourite colours, snacks, characters, brands..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* THINGS TO AVOID */}
              <div>
                <label
                  htmlFor="avoid"
                  className="text-sm font-semibold"
                >
                  🚫 Anything to avoid?
                </label>

                <textarea
                  id="avoid"
                  name="avoid"
                  rows={3}
                  placeholder="Things you dislike, allergies or gifts you would prefer not to receive..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              {/* ADDITIONAL MESSAGE */}
              <div>
                <label
                  htmlFor="message"
                  className="text-sm font-semibold"
                >
                  💌 A little message for your Santa
                </label>

                <textarea
                  id="message"
                  name="message"
                  rows={3}
                  placeholder="Anything else you would like your Secret Santa to know..."
                  className={`${inputClass} resize-y`}
                />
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
                    ? "Saving Wishlist..."
                    : "🎁 Save My Wishlist"}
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

          {/* SIDEBAR */}
          <aside className="space-y-6">

            <section className="rounded-3xl bg-pine p-7 text-white">

              <span className="text-4xl">🎅</span>

              <h2 className="mt-4 text-xl font-bold">
                Santa&apos;s Wishlist Tips
              </h2>

              <div className="mt-7 space-y-6">

                <div className="flex gap-4">
                  <span className="text-2xl">🎯</span>

                  <div>
                    <h3 className="font-semibold">
                      Be specific
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Mention things you genuinely
                      enjoy to help your Santa choose.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="text-2xl">💰</span>

                  <div>
                    <h3 className="font-semibold">
                      Remember the budget
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Suggest gifts within your
                      exchange&apos;s agreed budget.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="text-2xl">✨</span>

                  <div>
                    <h3 className="font-semibold">
                      Leave room for surprises
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      Give hints without taking away
                      all the Christmas magic.
                    </p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <span className="text-2xl">❤️</span>

                  <div>
                    <h3 className="font-semibold">
                      It&apos;s the thought that counts
                    </h3>

                    <p className="mt-1 text-sm leading-relaxed text-white/80">
                      The best gifts come from the heart.
                    </p>
                  </div>
                </div>

              </div>

            </section>

            {/* PRIVACY REMINDER */}
            <section className="festive-card p-6">

              <span className="text-3xl">🔒</span>

              <h3 className="mt-3 font-bold">
                A little privacy reminder
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted">
                Share only information you are comfortable
                sharing with your gift giver. Avoid adding
                sensitive personal details.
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