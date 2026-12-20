"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import { getMyRecipient } from "@/app/actions/exchanges";
import type {
  GetMyRecipientInput,
  GetMyRecipientResult,
} from "@/types/backend";

type RevealStage =
  | "waiting"
  | "shaking"
  | "drawing"
  | "unfolding"
  | "revealed";

export default function RevealAssignment() {
  return (
    <Suspense
      fallback={
        <main className="festive-background flex min-h-screen items-center justify-center p-6">
          <div role="status" className="festive-card p-8 text-center">
            <div className="text-4xl">🎅</div>
            <p className="mt-4 font-semibold text-burgundy">
              Preparing your Christmas surprise...
            </p>
          </div>
        </main>
      }
    >
      <RevealContent />
    </Suspense>
  );
}

function RevealContent() {
  const searchParams = useSearchParams();
  const exchangeId = searchParams.get("exchangeId")?.trim() ?? "";

  return (
    <RevealExperience key={exchangeId} exchangeId={exchangeId} />
  );
}

function RevealExperience({ exchangeId }: { exchangeId: string }) {
  const [stage, setStage] = useState<RevealStage>("waiting");
  const [result, setResult] = useState<GetMyRecipientResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestPending = useRef(false);

  useEffect(() => {
    let nextStage: RevealStage;
    let duration: number;

    switch (stage) {
      case "shaking":
        nextStage = "drawing";
        duration = 1800;
        break;
      case "drawing":
        nextStage = "unfolding";
        duration = 2500;
        break;
      case "unfolding":
        nextStage = "revealed";
        duration = 2200;
        break;
      default:
        return;
    }

    const timer = window.setTimeout(() => {
      setStage(nextStage);
    }, duration);

    return () => window.clearTimeout(timer);
  }, [stage]);

  async function startReveal() {
    if (stage !== "waiting" || requestPending.current) return;

    setError("");

    if (!exchangeId) {
      setError(
        "No exchange selected. Please open the reveal page from your Secret Santa exchange."
      );
      return;
    }

    requestPending.current = true;
    setLoading(true);

    try {
      const input: GetMyRecipientInput = { exchangeId };
      const response = await getMyRecipient(input);

      if (!response.success) {
        setError(response.error.message);
        return;
      }

      setResult(response.data);

      if (
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        setStage("revealed");
      } else {
        setStage("shaking");
      }
    } catch {
      setError(
        "Something went wrong while retrieving your recipient. Please try again."
      );
    } finally {
      requestPending.current = false;
      setLoading(false);
    }
  }

  const isAnimating =
    stage === "shaking" ||
    stage === "drawing" ||
    stage === "unfolding";

  const wishlist = result?.wishlist;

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

      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
        <section className="fade-up mb-8 text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#fff0d5] text-4xl">
            🎁
          </div>

          <p className="mt-6 text-xs font-bold uppercase tracking-widest text-burgundy">
            A little Christmas magic
          </p>

          <h1 className="mt-3 text-3xl font-extrabold sm:text-5xl">
            The Secret Santa Reveal
          </h1>

          <p className="mx-auto mt-4 max-w-lg leading-relaxed text-muted">
            Give Santa&apos;s hat a shake and discover your lucky recipient!
          </p>
        </section>

        {!exchangeId && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
          >
            No exchange selected. Open this page from your Secret Santa
            exchange to discover your recipient.
          </div>
        )}

        <section
          aria-busy={loading || isAnimating}
          className="festive-card fade-up overflow-hidden p-6 text-center sm:p-12"
        >
          <div
            aria-hidden="true"
            className="relative mx-auto mb-5 flex h-64 items-center justify-center"
          >
            {/* Corrected Santa hat */}
            <div
              className={`santa-hat relative z-10 ${
                stage === "shaking" ? "santa-shake" : ""
              } ${
                stage === "drawing" ||
                stage === "unfolding" ||
                stage === "revealed"
                  ? "hat-open"
                  : ""
              }`}
            >
              <div className="santa-hat-cone" />
              <div className="santa-hat-brim" />
              <div className="santa-hat-pom" />
            </div>

            {(stage === "drawing" ||
              stage === "unfolding" ||
              stage === "revealed") && (
              <div
                className={`reveal-paper ${
                  stage === "drawing"
                    ? "paper-drawing"
                    : stage === "unfolding"
                      ? "paper-unfolding"
                      : "paper-revealed"
                }`}
              >
                <span>🎁</span>
              </div>
            )}

            {stage === "shaking" && (
              <>
                <span className="sparkle absolute left-1/4 top-5 text-3xl">
                  ✨
                </span>
                <span className="sparkle absolute right-1/4 top-10 text-2xl">
                  ⭐
                </span>
                <span className="sparkle absolute bottom-5 left-1/3 text-2xl">
                  ❄
                </span>
              </>
            )}
          </div>

          {stage === "waiting" && (
            <>
              <h2 className="text-2xl font-bold text-burgundy">
                Your Christmas surprise awaits!
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                Once your organiser reveals the draw, a little secret
                note will be waiting inside Santa&apos;s hat.
              </p>

              {error && (
                <div
                  role="alert"
                  className="mx-auto mt-6 max-w-md rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
                >
                  {error}
                </div>
              )}

              <button
                type="button"
                onClick={startReveal}
                disabled={loading || !exchangeId}
                className="mx-auto mt-8 flex w-full max-w-sm items-center justify-center gap-3 rounded-xl bg-burgundy px-6 py-4 font-semibold text-white transition hover:bg-burgundy-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading && (
                  <span
                    aria-hidden="true"
                    className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  />
                )}

                {loading
                  ? "Checking your assignment..."
                  : "🎅 Shake Santa's Hat!"}
              </button>

              <p className="mt-4 text-xs leading-relaxed text-muted">
                Your recipient can only be revealed after your organiser
                releases the draw.
              </p>
            </>
          )}

          {stage === "drawing" && (
            <div className="py-4">
              <h2 className="text-2xl font-bold">
                A little note has appeared! ✨
              </h2>
              <p className="mt-3 text-sm text-muted">
                Let&apos;s carefully unfold it...
              </p>
            </div>
          )}

          {stage === "unfolding" && (
            <div className="py-4">
              <h2 className="text-2xl font-bold">
                The moment of truth... 🤫
              </h2>
              <p className="mt-3 text-sm text-muted">
                Santa&apos;s secret is about to be revealed!
              </p>
            </div>
          )}

          {stage === "revealed" && result && (
            <div aria-live="polite" className="reveal-appear py-4">
              <p className="text-xs font-bold uppercase tracking-widest text-burgundy">
                ✨ And your Secret Santa recipient is...
              </p>

              <div className="mt-5 text-5xl">🎉</div>

              <div className="mt-6 rounded-3xl border border-[#d4af37]/40 bg-cream p-6 sm:p-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  You are gifting
                </p>

                <h2 className="mt-3 break-words text-3xl font-extrabold text-burgundy sm:text-5xl">
                  {result.recipient.displayName}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  It&apos;s your turn to make their Christmas a little
                  more magical.
                </p>
              </div>

              {/* Recipient Wishlist */}
              <div className="mt-7 rounded-3xl border border-[#d4af37]/40 bg-white p-6 text-left shadow-sm sm:p-8">
                <div className="text-center">
                  <div className="text-4xl">🎁</div>

                  <h3 className="mt-3 text-xl font-extrabold text-burgundy sm:text-2xl">
                    Their Christmas Wishlist
                  </h3>

                  <p className="mt-2 text-sm text-muted">
                    A little help from Santa to find the perfect gift!
                  </p>
                </div>

                {wishlist ? (
                  <div className="mt-7 space-y-6">
                    <div>
                      <h4 className="font-bold text-burgundy">
                        🎀 Gift Ideas
                      </h4>

                      {wishlist.giftIdeas.length > 0 ? (
                        <ul className="mt-3 space-y-2">
                          {wishlist.giftIdeas.map((idea, index) => (
                            <li
                              key={`${index}-${idea}`}
                              className="flex items-start gap-3 rounded-xl bg-[#fff8ed] p-3 text-sm leading-relaxed text-gray-700"
                            >
                              <span aria-hidden="true">🎁</span>
                              <span>{idea}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-sm text-muted">
                          No specific gift ideas added.
                        </p>
                      )}
                    </div>

                    {wishlist.interests?.trim() && (
                      <div>
                        <h4 className="font-bold text-burgundy">
                          ❤️ Interests
                        </h4>
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#fff8ed] p-3 text-sm leading-relaxed text-gray-700">
                          {wishlist.interests}
                        </p>
                      </div>
                    )}

                    {wishlist.preferences?.trim() && (
                      <div>
                        <h4 className="font-bold text-burgundy">
                          ✨ Preferences
                        </h4>
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#fff8ed] p-3 text-sm leading-relaxed text-gray-700">
                          {wishlist.preferences}
                        </p>
                      </div>
                    )}

                    {wishlist.thingsToAvoid?.trim() && (
                      <div>
                        <h4 className="font-bold text-burgundy">
                          🚫 Things to Avoid
                        </h4>
                        <p className="mt-2 whitespace-pre-wrap rounded-xl bg-[#fff8ed] p-3 text-sm leading-relaxed text-gray-700">
                          {wishlist.thingsToAvoid}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-7 rounded-xl bg-[#fff8ed] p-5 text-center">
                    <div className="text-3xl">📝</div>
                    <p className="mt-3 font-semibold text-burgundy">
                      No wishlist just yet!
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      Your recipient hasn&apos;t added their wishlist.
                      Time to get creative with your gift!
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-6 rounded-2xl bg-[#e4f1e8] p-5">
                <p className="font-bold text-pine">
                  🎁 Time to find the perfect gift!
                </p>
                <p className="mt-2 text-sm leading-relaxed text-pine">
                  Keep their identity a secret and make their Christmas
                  special.
                </p>
              </div>

              <Link
                href="/dashboard"
                className="mx-auto mt-8 block max-w-sm rounded-xl bg-pine px-6 py-4 font-semibold text-white transition hover:bg-[#123d2e]"
              >
                Back to Dashboard
              </Link>
            </div>
          )}
        </section>

        <section className="festive-card mt-7 p-6 text-center">
          <div className="text-3xl">🤫</div>
          <h2 className="mt-3 font-bold text-burgundy">
            Remember, it&apos;s a secret!
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your assignment is meant only for you. Keep the surprise alive
            until gifting day!
          </p>
        </section>

        <footer className="mt-12 text-center text-sm text-muted">
          Made with ❤️ and a little Christmas magic.
        </footer>
      </div>
    </main>
  );
}