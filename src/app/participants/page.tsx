
import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import CopyInvitationCode from "@/components/copy-invitation-code";
import GenerateDrawButton from "@/components/generate-draw-button";
import RevealDrawButton from "@/components/reveal-draw-button";
import {
  getExchange,
  getParticipants,
  getExchangeInvitationCode,
  getMyExchanges,
} from "@/app/actions/exchanges";
import { getCurrentUser, UnauthorizedError } from "@/lib/server/auth";

interface ParticipantsPageProps {
  searchParams: Promise<{
    exchangeId?: string | string[];
  }>;
}

function formatDate(date: string | null) {
  if (!date) return "Not set";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

async function ParticipantsContent({
  searchParams,
}: ParticipantsPageProps) {
  const params = await searchParams;
  const exchangeId = params.exchangeId;

  if (!exchangeId || Array.isArray(exchangeId)) {
    return (
      <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#8b2638] hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <p className="mt-8 text-red-700">
            No valid exchange was selected. Please return to your dashboard.
          </p>
        </div>
      </main>
    );
  }

  // Step 1: Verify authentication.
  try {
    await getCurrentUser();
  } catch (error) {
    if (error instanceof UnauthorizedError) {
      redirect("/login");
    }

    throw error;
  }

  // Step 2: Verify the user's role in this exchange.
  const myExchangesResult = await getMyExchanges({});

  if (!myExchangesResult.success) {
    if (myExchangesResult.error.code === "UNAUTHORIZED") {
      redirect("/login");
    }

    throw new Error("Unable to verify exchange permissions.");
  }

  const userExchange = myExchangesResult.data.exchanges.find(
    (exchange) => exchange.id === exchangeId
  );

  if (!userExchange) {
    redirect("/dashboard");
  }

  if (
    userExchange.role !== "organizer" &&
    userExchange.role !== "both"
  ) {
    redirect("/dashboard");
  }

  // Step 3: Fetch exchange information after authorization.
  const [
    exchangeResult,
    participantsResult,
    invitationCodeResult,
  ] = await Promise.all([
    getExchange({ exchangeId }),
    getParticipants({ exchangeId }),
    getExchangeInvitationCode({ exchangeId }),
  ]);

  if (!exchangeResult.success) {
    return (
      <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#8b2638] hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <p className="mt-8 text-red-700">
            Could not load exchange: {exchangeResult.error.message}
          </p>
        </div>
      </main>
    );
  }

  if (!participantsResult.success) {
    return (
      <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-[#8b2638] hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <p className="mt-8 text-red-700">
            Could not load participants: {participantsResult.error.message}
          </p>
        </div>
      </main>
    );
  }

  const { exchange, participantCount } = exchangeResult.data;
  const participants = participantsResult.data.participants;

  const wishlistCompleted = participants.filter(
    (person) => person.wishlistCompleted
  ).length;

  const allWishlistsCompleted =
    participants.length > 0 &&
    wishlistCompleted === participants.length;

  const canGenerateDraw =
    participants.length >= 3 &&
    allWishlistsCompleted &&
    !exchange.revealedAt;

  const isRegeneration =
    exchange.status === "drawn" && !exchange.revealedAt;

  const canRevealDraw =
    exchange.status === "drawn" && !exchange.revealedAt;

  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            Organizer Dashboard
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Manage Participants 🎅
          </h1>

          <p className="text-[#76545a]">
            Keep track of everyone participating in your Secret Santa exchange.
          </p>
        </section>

        {/* Exchange Summary */}
        <section className="mb-8 rounded-3xl bg-[#6f1d2c] p-8 text-white">
          <p className="mb-2 text-sm text-[#f5dfe1]">
            Current Exchange
          </p>

          <h2 className="mb-2 text-2xl font-bold">
            {exchange.name} 🎄
          </h2>

          <p className="text-sm text-[#f5dfe1]">
            Gift Budget:{" "}
            {new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: exchange.currency || "INR",
              maximumFractionDigits: 0,
            }).format(exchange.giftBudget)}
            {" · "}
            Exchange Date: {formatDate(exchange.exchangeDate)}
          </p>

          {/* Organizer-only Invitation Code */}
          {invitationCodeResult.success ? (
            <div className="mt-6 border-t border-white/20 pt-5">
              <p className="mb-1 text-sm font-semibold text-[#f5dfe1]">
                Your Exchange Invitation Code
              </p>

              <p className="text-sm text-[#f5dfe1]">
                Share this code with people you want to invite.
              </p>

              <CopyInvitationCode
                invitationCode={
                  invitationCodeResult.data.invitationCode
                }
              />
            </div>
          ) : (
            <div className="mt-6 border-t border-white/20 pt-5">
              <p className="text-sm text-[#f5dfe1]">
                We couldn&apos;t retrieve the invitation code. Please try again.
              </p>
            </div>
          )}
        </section>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">
              Joined Participants
            </p>

            <h3 className="mt-2 text-3xl font-bold">
              {participantCount}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">
              Maximum Capacity
            </p>

            <h3 className="mt-2 text-3xl font-bold text-green-700">
              {exchange.maxParticipants}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">
              Available Spots
            </p>

            <h3 className="mt-2 text-3xl font-bold text-orange-600">
              {Math.max(0, exchange.maxParticipants - participantCount)}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">
              Wishlists Completed
            </p>

            <h3 className="mt-2 text-3xl font-bold text-[#8b2638]">
              {wishlistCompleted}/{participants.length}
            </h3>
          </div>
        </section>

        {/* Participants List */}
        <section className="mb-8 rounded-3xl border border-[#eadbd5] bg-white p-6 shadow-sm">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold">
              Participants
            </h2>

            <span className="rounded-full bg-[#fff0e8] px-4 py-2 text-sm font-semibold text-[#8b2638]">
              {participantCount} Joined
            </span>
          </div>

          <div className="space-y-4">
            {participants.map((person) => (
              <div
                key={person.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#eadbd5] p-4"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fff0e8] text-xl">
                    👤
                  </div>

                  <div>
                    <h3 className="font-semibold">
                      {person.displayName}
                    </h3>

                    <p className="text-sm text-[#76545a]">
                      Joined {formatDate(person.joinedAt)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    Joined
                  </span>

                  <span
                    className={`text-xs font-medium ${
                      person.wishlistCompleted
                        ? "text-green-700"
                        : "text-orange-600"
                    }`}
                  >
                    {person.wishlistCompleted
                      ? "✓ Wishlist complete"
                      : "Wishlist pending"}
                  </span>
                </div>
              </div>
            ))}

            {participants.length === 0 && (
              <p className="py-8 text-center text-sm text-[#76545a]">
                No participants have joined this exchange yet.
              </p>
            )}
          </div>
        </section>

        {/* Matching / Draw Generation and Reveal */}
        <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 text-center shadow-sm">
          <div className="mb-4 text-5xl">🎁</div>

          <h2 className="mb-3 text-2xl font-bold">
            Ready to Draw Names?
          </h2>

          <p className="mx-auto mb-6 max-w-lg text-sm text-[#76545a]">
            Make sure everyone has joined and completed their wishlist
            before starting the Secret Santa draw.
          </p>

          <p className="text-sm font-semibold text-[#8b2638]">
            {participants.length < 3
              ? "At least 3 participants are required."
              : !allWishlistsCompleted
                ? "Waiting for all participants to complete their wishlists."
                : exchange.revealedAt
                  ? "The Secret Santa draw has already been revealed."
                  : isRegeneration
                    ? "A draw already exists. You can regenerate it before reveal."
                    : "All participants are ready for the draw."}
          </p>

          {canGenerateDraw && (
            <GenerateDrawButton
              exchangeId={exchange.id}
              isRegeneration={isRegeneration}
            />
          )}

          {/* Reveal Draw - organizer only, after generation and before reveal */}
          {canRevealDraw && (
            <RevealDrawButton exchangeId={exchange.id} />
          )}

          {exchange.revealedAt && (
            <p className="mt-4 text-sm font-medium text-green-700">
              The draw has been revealed. Assignments are now available to participants.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function ParticipantsPage({
  searchParams,
}: ParticipantsPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
          <div className="mx-auto max-w-6xl">
            Loading exchange participants...
          </div>
        </main>
      }
    >
      <ParticipantsContent searchParams={searchParams} />
    </Suspense>
  );
}
