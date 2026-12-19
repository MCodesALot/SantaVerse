
"use client";

import { useState } from "react";
import Link from "next/link";

type RevealStage =
  | "waiting"
  | "shaking"
  | "drawing"
  | "unfolding"
  | "revealed";

export default function RevealAssignment() {
  const [stage, setStage] = useState<RevealStage>("waiting");

  function startReveal() {
    if (stage !== "waiting") return;

    setStage("shaking");

    setTimeout(() => {
      setStage("drawing");

      setTimeout(() => {
        setStage("unfolding");

        setTimeout(() => {
          setStage("revealed");
        }, 2200);
      }, 2500);
    }, 1800);
  }

  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-8 mt-8 text-center">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            A little Christmas magic
          </p>

          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            The Secret Santa Reveal 🎅
          </h1>

          <p className="text-[#76545a]">
            Give Santa&apos;s hat a shake and discover your lucky recipient!
          </p>
        </section>

        <section className="overflow-hidden rounded-3xl border border-[#eadbd5] bg-white p-8 text-center shadow-sm md:p-12">
          {/* Animation stage */}
          <div className="relative mx-auto mb-5 flex h-64 items-center justify-center">
            {/* CSS Santa Hat */}
            <div
              className={`santa-hat relative z-10 ${
                stage === "shaking" ? "santa-shake" : ""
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

            {/* Folded paper */}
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
                    <div className="paper-message">✨</div>
                  )}
                </div>
              </div>
            )}

            {stage === "shaking" && (
              <>
                <span className="absolute left-1/4 top-5 text-3xl sparkle">✨</span>
                <span className="absolute right-1/4 top-10 text-2xl sparkle">⭐</span>
                <span className="absolute bottom-5 left-1/3 text-2xl sparkle">❄️</span>
              </>
            )}
          </div>

          {/* Waiting */}
          {stage === "waiting" && (
            <>
              <h2 className="mb-3 text-2xl font-bold">
                Your destiny is in Santa&apos;s hat!
              </h2>

              <p className="mx-auto mb-8 max-w-md text-sm text-[#76545a]">
                A little folded note is waiting inside. Give the hat a
                shake and find out who you&apos;re gifting!
              </p>

              <button
                onClick={startReveal}
                className="rounded-xl bg-[#6f1d2c] px-8 py-4 font-semibold text-white transition hover:-translate-y-1 hover:bg-[#8b2638]"
              >
                🎅 Shake Santa&apos;s Hat!
              </button>
            </>
          )}

          {stage === "shaking" && (
            <div className="py-4">
              <h2 className="text-2xl font-bold">
                Shake, shake, shake! 🎄
              </h2>
              <p className="mt-3 text-sm text-[#76545a]">
                Santa is mixing up the names...
              </p>
            </div>
          )}

          {stage === "drawing" && (
            <div className="py-4">
              <h2 className="text-2xl font-bold">
                A little note has appeared! ✨
              </h2>
              <p className="mt-3 text-sm text-[#76545a]">
                Let&apos;s carefully unfold it...
              </p>
            </div>
          )}

          {stage === "unfolding" && (
            <div className="py-4">
              <h2 className="text-2xl font-bold">
                The moment of truth... 🤫
              </h2>
              <p className="mt-3 text-sm text-[#76545a]">
                Santa&apos;s secret is about to be revealed!
              </p>
            </div>
          )}

          {stage === "revealed" && (
            <div className="reveal-appear py-4">
              <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
                ✨ And your Secret Santa recipient is...
              </p>

              <div className="mb-5 text-5xl">🎉</div>

              <h2 className="mb-5 text-4xl font-bold text-[#8b2638]">
                Your Secret Recipient!
              </h2>

              <p className="mx-auto max-w-md text-sm text-[#76545a]">
                Their actual name will appear here once we connect
                the secure assignment backend.
              </p>

              <div className="mt-7 rounded-2xl bg-[#fff8f0] p-5">
                <p className="font-semibold">
                  🎁 Time to find the perfect gift!
                </p>
                <p className="mt-2 text-sm text-[#76545a]">
                  Keep the identity a secret and make their Christmas special.
                </p>
              </div>
            </div>
          )}
        </section>

        <div className="mt-8 rounded-2xl border border-[#eadbd5] bg-white p-5 text-center">
          <p className="text-sm font-semibold">
            🤫 Remember: It&apos;s a secret!
          </p>
          <p className="mt-2 text-xs text-[#98777b]">
            Your assignment should only be visible to you.
          </p>
        </div>
      </div>
    </main>
  );
}
