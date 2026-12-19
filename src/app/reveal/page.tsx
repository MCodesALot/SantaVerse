"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";

import type {
  BackendResponse,
  GetMyRecipientInput,
  GetMyRecipientResult,
} from "@/types/backend";

type RevealStage =
  | "waiting"
  | "shaking"
  | "drawing"
  | "unfolding"
  | "revealed";

// Integration point for Person 1.
// Replace this function with the actual getMyRecipient
// backend request.
//
// The backend must verify that the participant is
// authorized and the organizer has revealed the draw.
async function fetchRecipient(
  input: GetMyRecipientInput
): Promise<BackendResponse<GetMyRecipientResult>> {
  void input;

  return {
    success: false,
    error: {
      code: "NOT_CONNECTED",
      message:
        "Recipient reveal is not connected to the backend yet.",
    },
  };
}

export default function RevealAssignment() {
  return (
    <Suspense
      fallback={
        <main className="festive-background flex min-h-screen items-center justify-center p-6">
          <div
            role="status"
            className="festive-card p-8 text-center"
          >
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

  const exchangeId =
    searchParams.get("exchangeId")?.trim() ?? "";

  return (
    <RevealExperience
      key={exchangeId}
      exchangeId={exchangeId}
    />
  );
}

function RevealExperience({
  exchangeId,
}: {
  exchangeId: string;
}) {
  const [stage, setStage] =
    useState<RevealStage>("waiting");

  const [result, setResult] =
    useState<GetMyRecipientResult | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const requestPending = useRef(false);

  // Automatically advance the animation stages.
  // Clear timers when the component unmounts.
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
    if (
      stage !== "waiting" ||
      requestPending.current
    ) {
      return;
    }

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
      const input: GetMyRecipientInput = {
        exchangeId,
      };

      const response = await fetchRecipient(input);

      if (!response.success) {
        setError(response.error.message);
        return;
      }

      setResult(response.data);

      // Respect the user's reduced-motion preference.
      if (
        window.matchMedia(
          "(prefers-reduced-motion: reduce)"
        ).matches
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

      <div className="mx-auto max-w-3xl px-5 py-10 sm:px-8 sm:py-14">

        {/* PAGE HEADING */}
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
            Give Santa&apos;s hat a shake and discover
            your lucky recipient!
          </p>

        </section>

        {/* MISSING EXCHANGE NOTICE */}
        {!exchangeId && (
          <div
            role="status"
            className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900"
          >
            No exchange selected. Open this page from
            your Secret Santa exchange to discover
            your recipient.
          </div>
        )}

        {/* MAIN REVEAL CARD */}
        <section
          aria-busy={loading || isAnimating}
          className="festive-card fade-up overflow-hidden p-6 text-center sm:p-12"
        >

          {/* ANIMATION STAGE */}
          <div
            aria-hidden="true"
            className="relative mx-auto mb-5 flex h-64 items-center justify-center"
          >

            {/* CSS SANTA HAT */}
            <div
              className={`santa-hat relative z-10 ${
                stage === "shaking"
                  ? "santa-shake"
                  : ""
              } ${
                stage === "drawing" ||
                stage === "unfolding" ||
                stage === "revealed"
                  ? "hat-settle"
                  : ""
              }`}
            >
              <div className="santa-hat-cone" />
              <div className="santa-hat-brim" />
              <div className="santa-hat-pom" />
            </div>

            {/* FOLDED PAPER */}
            {(stage === "drawing" ||
              stage === "unfolding" ||
              stage === "revealed") && (
              <div
                className={`absolute z-20 ${
                  stage === "drawing"
                    ? "paper-float"
                    : stage === "unfolding"
                    ? "paper-unfold"
                    : "paper-open"
                }`}
              >
                <div className="paper-sheet">

                  <div className="paper-fold" />

                  {stage === "revealed" && (
                    <div className="paper-message">
                      ✨
                    </div>
                  )}

                </div>
              </div>
            )}

            {/* SPARKLES */}
            {stage === "shaking" && (
              <>
                <span className="sparkle absolute left-1/4 top-5 text-3xl">
                  ✨
                </span>

                <span className="sparkle absolute right-1/4 top-10 text-2xl">
                  ⭐
                </span>

                <span className="sparkle absolute bottom-5 left-1/3 text-2xl">
                  ❄️
                </span>
              </>
            )}

          </div>

          {/* WAITING STATE */}
          {stage === "waiting" && (
            <>

              <h2 className="text-2xl font-bold text-burgundy">
                Your Christmas surprise awaits!
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted">
                Once your organiser reveals the draw,
                a little secret note will be waiting
                inside Santa&apos;s hat.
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
                disabled={loading}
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
                Your recipient can only be revealed
                after your organiser releases the draw.
              </p>

            </>
          )}

          {/* ANIMATION STATUS */}
          {isAnimating && (
            <div
              role="status"
              aria-live="polite"
              className="py-4"
            >

              {stage === "shaking" && (
                <>
                  <h2 className="text-2xl font-bold text-burgundy">
                    Shake, shake, shake! 🎄
                  </h2>

                  <p className="mt-3 text-sm text-muted">
                    Santa is finding your secret note...
                  </p>
                </>
              )}

              {stage === "drawing" && (
                <>
                  <h2 className="text-2xl font-bold text-burgundy">
                    A little note has appeared! ✨
                  </h2>

                  <p className="mt-3 text-sm text-muted">
                    Let&apos;s carefully unfold it...
                  </p>
                </>
              )}

              {stage === "unfolding" && (
                <>
                  <h2 className="text-2xl font-bold text-burgundy">
                    The moment of truth... 🤫
                  </h2>

                  <p className="mt-3 text-sm text-muted">
                    Santa&apos;s secret is about to
                    be revealed!
                  </p>
                </>
              )}

              {/* ANIMATION PROGRESS */}
              <div className="mx-auto mt-8 flex max-w-xs justify-center gap-2">

                <div className="h-2 flex-1 rounded-full bg-burgundy" />

                <div
                  className={`h-2 flex-1 rounded-full ${
                    stage === "drawing" ||
                    stage === "unfolding"
                      ? "bg-burgundy"
                      : "bg-border"
                  }`}
                />

                <div
                  className={`h-2 flex-1 rounded-full ${
                    stage === "unfolding"
                      ? "bg-burgundy"
                      : "bg-border"
                  }`}
                />

              </div>

            </div>
          )}

          {/* SUCCESSFUL RECIPIENT REVEAL */}
          {stage === "revealed" && result && (
            <div
              aria-live="polite"
              className="reveal-appear py-4"
            >

              <p className="text-xs font-bold uppercase tracking-widest text-burgundy">
                ✨ And your Secret Santa recipient is...
              </p>

              <div className="mt-5 text-5xl">
                🎉
              </div>

              <div className="mt-6 rounded-3xl border border-[#d4af37]/40 bg-cream p-6 sm:p-8">

                <p className="text-xs font-semibold uppercase tracking-widest text-muted">
                  You are gifting
                </p>

                <h2 className="mt-3 break-words text-3xl font-extrabold text-burgundy sm:text-5xl">
                  {result.recipient.displayName}
                </h2>

                <p className="mt-4 text-sm leading-relaxed text-muted">
                  It&apos;s your turn to make their
                  Christmas a little more magical.
                </p>

              </div>

              <div className="mt-6 rounded-2xl bg-[#e4f1e8] p-5">

                <p className="font-bold text-pine">
                  🎁 Time to find the perfect gift!
                </p>

                <p className="mt-2 text-sm leading-relaxed text-pine">
                  Keep their identity a secret and
                  make their Christmas special.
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

        {/* PRIVACY REMINDER */}
        <section className="festive-card mt-7 p-6 text-center">

          <div className="text-3xl">
            🤫
          </div>

          <h2 className="mt-3 font-bold text-burgundy">
            Remember, it&apos;s a secret!
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            Your assignment is meant only for you.
            Keep the surprise alive until gifting day!
          </p>

        </section>

        {/* FOOTER */}
        <footer className="mt-12 text-center text-sm text-muted">
          Made with ❤️ and a little Christmas magic.
        </footer>

      </div>

    </main>
  );
}