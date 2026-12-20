
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useState,
  type FormEvent,
} from "react";

import {
  checkWishlistAuthentication,
  getExchange,
  getMyWishlist,
  saveWishlist,
} from "@/app/actions/exchanges";

import type {
  Exchange,
  Wishlist as WishlistData,
  SaveWishlistInput,
} from "@/types/backend";

export default function Wishlist() {
  return (
    <Suspense
      fallback={
        <main className="festive-background flex min-h-screen items-center justify-center p-6">
          <div role="status" className="festive-card p-8 text-center">
            <div className="text-4xl">🎁</div>
            <p className="mt-4 font-semibold text-burgundy">
              Loading your wishlist...
            </p>
          </div>
        </main>
      }
    >
      <WishlistContent />
    </Suspense>
  );
}

function WishlistContent() {
  const searchParams = useSearchParams();
  const exchangeId = searchParams.get("exchangeId")?.trim() ?? "";

  return (
    <WishlistForm key={exchangeId} exchangeId={exchangeId} />
  );
}

function WishlistForm({ exchangeId }: { exchangeId: string }) {
  const [exchange, setExchange] = useState<
    Pick<Exchange, "giftBudget" | "currency" | "status"> | null
  >(null);

  const [giftIdeas, setGiftIdeas] = useState("");
  const [interests, setInterests] = useState("");
  const [preferences, setPreferences] = useState("");
  const [thingsToAvoid, setThingsToAvoid] = useState("");

  const [error, setError] = useState("");
  const [accessDenied, setAccessDenied] = useState(false);
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const isWishlistLocked = exchange?.status === "drawn";

  const inputClass =
    "mt-2 w-full rounded-xl border border-border bg-white px-4 py-3.5 text-foreground outline-none placeholder:text-muted/60 focus:border-burgundy focus:ring-2 focus:ring-burgundy/10";

  useEffect(() => {
    let active = true;

    async function loadWishlistData() {
      if (!exchangeId) {
        setAccessDenied(true);
        setError(
          "No exchange selected. Please open your wishlist from a Secret Santa exchange."
        );
        setInitialLoading(false);
        return;
      }

      setInitialLoading(true);
      setError("");
      setAccessDenied(false);
      setExchange(null);

      try {
        const isAuthenticated = await checkWishlistAuthentication();

        if (!active) return;

        if (!isAuthenticated) {
          setAccessDenied(true);
          setError("Please log in to access your wishlist.");
          return;
        }

        const exchangeResponse = await getExchange({ exchangeId });

        if (!active) return;

        if (!exchangeResponse.success) {
          if (exchangeResponse.error.code === "EXCHANGE_NOT_FOUND") {
            setAccessDenied(true);
            setError("Exchange not found or you do not have access.");
          } else if (exchangeResponse.error.code === "UNAUTHORIZED") {
            setAccessDenied(true);
            setError("Please log in to access your wishlist.");
          } else {
            setError(exchangeResponse.error.message);
          }

  return;
}

        const wishlistResponse = await getMyWishlist({ exchangeId });

        if (!active) return;

        if (!wishlistResponse.success) {
          if (
            wishlistResponse.error.code === "UNAUTHORIZED" ||
            wishlistResponse.error.code === "EXCHANGE_NOT_FOUND" ||
            wishlistResponse.error.code === "FORBIDDEN"
          ) {
            setAccessDenied(true);
            setError("Exchange not found or you do not have access.");
          } else {
            setError(wishlistResponse.error.message);
          }
          return;
        }

        setExchange({
          giftBudget: exchangeResponse.data.exchange.giftBudget,
          currency: exchangeResponse.data.exchange.currency,
          status: exchangeResponse.data.exchange.status,
        });

        const wishlist: WishlistData | null =
          wishlistResponse.data.wishlist;

        setGiftIdeas(wishlist?.giftIdeas.join("\n") ?? "");
        setInterests(wishlist?.interests ?? "");
        setPreferences(wishlist?.preferences ?? "");
        setThingsToAvoid(wishlist?.thingsToAvoid ?? "");
      } catch {
        if (active) {
          setError(
            "Something went wrong while loading your wishlist. Please try again."
          );
        }
      } finally {
        if (active) setInitialLoading(false);
      }
    }

    void loadWishlistData();

    return () => {
      active = false;
    };
  }, [exchangeId]);

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (accessDenied) return;

    clearMessages();

    if (!exchangeId) {
      setError("No exchange selected.");
      return;
    }

    if (isWishlistLocked) {
      setError(
        "The Secret Santa draw has been generated. Your wishlist can no longer be edited."
      );
      return;
    }

    const input: SaveWishlistInput = {
      exchangeId,
      giftIdeas: giftIdeas
        .split(/\r?\n/)
        .map((idea) => idea.trim())
        .filter(Boolean),
      interests: interests.trim() || null,
      preferences: preferences.trim() || null,
      thingsToAvoid: thingsToAvoid.trim() || null,
    };

    setLoading(true);

    try {
      const response = await saveWishlist(input);

      if (!response.success) {
        if (
          response.error.code === "UNAUTHORIZED" ||
          response.error.code === "EXCHANGE_NOT_FOUND" ||
          response.error.code === "FORBIDDEN"
        ) {
          setAccessDenied(true);
          setError("Exchange not found or you do not have access.");
          return;
        }

        setError(response.error.message);
        return;
      }

      const savedWishlist = response.data.wishlist;

      setGiftIdeas(savedWishlist.giftIdeas.join("\n"));
      setInterests(savedWishlist.interests ?? "");
      setPreferences(savedWishlist.preferences ?? "");
      setThingsToAvoid(savedWishlist.thingsToAvoid ?? "");

      setSuccess(
        "Your Christmas wishlist has been saved successfully!"
      );
    } catch {
      setError(
        "Something went wrong while saving your wishlist. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="festive-background min-h-screen">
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
        <div className="fade-up text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fff0d5] text-4xl">
            📝
          </div>

          <h1 className="mt-6 text-3xl font-extrabold sm:text-4xl">
            My Christmas Wishlist
          </h1>

          <p className="mx-auto mt-3 max-w-xl leading-relaxed text-muted">
            Help your Secret Santa find the perfect gift. Share your
            wishes, favourite things and a little about yourself!
          </p>

          <span className="mt-4 inline-block rounded-full bg-[#e4f1e8] px-4 py-2 text-xs font-semibold text-pine">
            Completely optional
          </span>
        </div>

        <section className="festive-card fade-up mt-8 p-6 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#fff0d5] text-3xl">
                💰
              </div>

              <div>
                <h2 className="text-lg font-bold text-burgundy">
                  Exchange Gift Budget
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Set by your Secret Santa organiser.
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-cream px-6 py-4 sm:text-right">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                Gift Budget
              </p>

              <p className="mt-1 break-words text-2xl font-extrabold text-pine">
                {exchange
                  ? `${exchange.currency} ${exchange.giftBudget.toLocaleString()}`
                  : initialLoading
                    ? "Loading..."
                    : "Not available"}
              </p>

              <p className="mt-1 text-xs text-muted">
                🔒 Read-only
              </p>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Keep your gift suggestions within the agreed exchange
            budget. Only the organiser can manage this amount.
          </p>
        </section>

        {initialLoading ? (
          <div
            role="status"
            className="festive-card mt-8 p-8 text-center"
          >
            <p className="font-semibold text-burgundy">
              Loading your wishlist...
            </p>
          </div>
        ) : accessDenied ? (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-200 bg-red-50 p-5 text-sm leading-relaxed text-red-700"
          >
            <p className="font-semibold">
              Access denied
            </p>
            <p className="mt-2">{error}</p>
            <Link
              href="/dashboard"
              className="mt-4 inline-block font-semibold underline"
            >
              Return to Dashboard →
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
              >
                {error}
              </div>
            )}

            {isWishlistLocked && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
              >
                🔒 The Secret Santa draw has been generated. Your
                wishlist is now locked and can no longer be edited.
              </div>
            )}

            <div className="mt-8 grid items-start gap-7 lg:grid-cols-[2fr_1fr]">
              <section className="festive-card fade-up p-6 sm:p-9">
                <h2 className="text-2xl font-bold">
                  Dear Secret Santa... 💌
                </h2>

                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Give your Santa a few helpful hints. All fields
                  are optional.
                </p>

                <form
                  onSubmit={handleSubmit}
                  aria-busy={loading}
                  className="mt-8 space-y-6"
                >
                  <div>
                    <label
                      htmlFor="giftIdeas"
                      className="text-sm font-semibold"
                    >
                      🎁 What would you love to receive?
                    </label>

                    <textarea
                      id="giftIdeas"
                      name="giftIdeas"
                      rows={5}
                      value={giftIdeas}
                      onChange={(event) => {
                        setGiftIdeas(event.target.value);
                        clearMessages();
                      }}
                      disabled={loading || isWishlistLocked}
                      placeholder={"A good mystery novel\nDark chocolates\nCute stationery\nA cosy hoodie"}
                      className={`${inputClass} resize-y`}
                    />

                    <p className="mt-2 text-xs text-muted">
                      Enter one gift idea per line. You can leave
                      this blank if you prefer.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="interests"
                      className="text-sm font-semibold"
                    >
                      ❤ Hobbies and interests
                    </label>

                    <textarea
                      id="interests"
                      name="interests"
                      rows={3}
                      value={interests}
                      onChange={(event) => {
                        setInterests(event.target.value);
                        clearMessages();
                      }}
                      disabled={loading || isWishlistLocked}
                      placeholder="Gaming, music, painting, reading, photography..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="preferences"
                      className="text-sm font-semibold"
                    >
                      ⭐ Favourite things and preferences
                    </label>

                    <textarea
                      id="preferences"
                      name="preferences"
                      rows={3}
                      value={preferences}
                      onChange={(event) => {
                        setPreferences(event.target.value);
                        clearMessages();
                      }}
                      disabled={loading || isWishlistLocked}
                      placeholder="Favourite colours, snacks, characters, brands..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="thingsToAvoid"
                      className="text-sm font-semibold"
                    >
                      🚫 Anything to avoid?
                    </label>

                    <textarea
                      id="thingsToAvoid"
                      name="thingsToAvoid"
                      rows={3}
                      value={thingsToAvoid}
                      onChange={(event) => {
                        setThingsToAvoid(event.target.value);
                        clearMessages();
                      }}
                      disabled={loading || isWishlistLocked}
                      placeholder="Things you dislike or gifts you would prefer not to receive..."
                      className={`${inputClass} resize-y`}
                    />
                  </div>

                  {error && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
                    >
                      {error}
                    </div>
                  )}

                  {success && (
                    <div
                      role="status"
                      className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold leading-relaxed text-pine"
                    >
                      ✓ {success}
                    </div>
                  )}

                  <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
                    <button
                      type="submit"
                      disabled={
                        loading || !exchangeId || isWishlistLocked
                      }
                      className="flex flex-1 items-center justify-center gap-3 rounded-xl bg-burgundy px-6 py-4 font-semibold text-white transition-colors hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {loading && (
                        <span
                          aria-hidden="true"
                          className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                        />
                      )}

                      {loading
                        ? "Saving Wishlist..."
                        : isWishlistLocked
                          ? "🔒 Wishlist Locked"
                          : "🎁 Save My Wishlist"}
                    </button>

                    <Link
                      href="/dashboard"
                      className="rounded-xl border border-border px-6 py-4 text-center font-semibold text-burgundy hover:bg-cream"
                    >
                      {success ? "Dashboard" : "Cancel"}
                    </Link>
                  </div>

                  {!isWishlistLocked && (
                    <div className="text-center">
                      <Link
                        href="/dashboard"
                        className="text-sm font-semibold text-muted hover:text-burgundy hover:underline"
                      >
                        I&apos;ll complete my wishlist later →
                      </Link>
                    </div>
                  )}
                </form>
              </section>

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
                        <h3 className="font-semibold">Be specific</h3>
                        <p className="mt-1 text-sm leading-relaxed text-white/80">
                          Mention things you genuinely enjoy to help
                          your Santa choose.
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
                          Suggest gifts within your exchange&apos;s
                          agreed budget.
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
                          Give hints without taking away all the
                          Christmas magic.
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <span className="text-2xl">❤</span>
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
          </>
        )}

        <footer className="mt-12 text-center text-sm text-muted">
          Made with ❤️ and a little Christmas magic.
        </footer>
      </div>
    </main>
  );
}
