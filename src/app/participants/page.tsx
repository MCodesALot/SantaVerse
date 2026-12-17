
"use client";

import { useState } from "react";

const initialParticipants = [
  { id: 1, name: "Alex Morgan", email: "alex@example.com", wishlist: true, status: "Joined" },
  { id: 2, name: "Jamie Smith", email: "jamie@example.com", wishlist: true, status: "Joined" },
  { id: 3, name: "Taylor Brown", email: "taylor@example.com", wishlist: false, status: "Joined" },
  { id: 4, name: "Jordan Lee", email: "jordan@example.com", wishlist: false, status: "Invitation pending" },
];

export default function Participants() {
  const [participants, setParticipants] = useState(initialParticipants);

  const joined = participants.filter(
    (person) => person.status === "Joined"
  );

  const pending = participants.filter(
    (person) => person.status === "Invitation pending"
  );

  const wishlistCompleted = joined.filter(
    (person) => person.wishlist
  ).length;

  function removeParticipant(id: number) {
    setParticipants((current) =>
      current.filter((person) => person.id !== id)
    );
  }

  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-6xl">

        <a
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </a>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            Organizer Dashboard
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Manage Participants 👥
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
            Christmas Gift Exchange 🎄
          </h2>

          <p className="text-sm text-[#f5dfe1]">
            Gift Budget: ₹500 · Exchange Date: 25 December
          </p>
        </section>

        {/* Statistics */}
        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">Total Participants</p>
            <h3 className="mt-2 text-3xl font-bold">
              {participants.length}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">Joined</p>
            <h3 className="mt-2 text-3xl font-bold text-green-700">
              {joined.length}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">Pending Invitations</p>
            <h3 className="mt-2 text-3xl font-bold text-orange-600">
              {pending.length}
            </h3>
          </div>

          <div className="rounded-2xl border border-[#eadbd5] bg-white p-5">
            <p className="text-sm text-[#76545a]">Wishlists Completed</p>
            <h3 className="mt-2 text-3xl font-bold text-[#8b2638]">
              {wishlistCompleted}/{joined.length}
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
              {joined.length} Joined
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
                      {person.name}
                    </h3>
                    <p className="text-sm text-[#76545a]">
                      {person.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      person.status === "Joined"
                        ? "bg-green-100 text-green-700"
                        : "bg-orange-100 text-orange-700"
                    }`}
                  >
                    {person.status}
                  </span>

                  <span className="text-xs text-[#76545a]">
                    {person.status === "Joined"
                      ? person.wishlist
                        ? "✓ Wishlist complete"
                        : "Wishlist pending"
                      : "Awaiting registration"}
                  </span>

                  <button
                    onClick={() => removeParticipant(person.id)}
                    className="rounded-lg border border-[#e5c9c2] px-3 py-2 text-xs font-semibold text-[#8b2638] hover:bg-[#fff0e8]"
                  >
                    Remove
                  </button>

                </div>

              </div>
            ))}

            {participants.length === 0 && (
              <p className="py-8 text-center text-sm text-[#76545a]">
                No participants yet.
              </p>
            )}

          </div>
        </section>

        {/* Matching */}
        <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 text-center shadow-sm">

          <div className="mb-4 text-5xl">🎁</div>

          <h2 className="mb-3 text-2xl font-bold">
            Ready to Draw Names?
          </h2>

          <p className="mx-auto mb-6 max-w-lg text-sm text-[#76545a]">
            Make sure everyone has joined and completed their wishlist
            before starting the Secret Santa draw.
          </p>

          <button
            disabled={
              joined.length < 2 ||
              wishlistCompleted !== joined.length
            }
            className="rounded-xl bg-[#6f1d2c] px-8 py-4 font-semibold text-white transition hover:bg-[#8b2638] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Start Secret Santa Draw 🎅
          </button>

          {wishlistCompleted !== joined.length && (
            <p className="mt-4 text-xs text-orange-600">
              Waiting for all joined participants to complete their wishlists.
            </p>
          )}

        </section>

      </div>
    </main>
  );
}
