
"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createExchange } from "@/app/actions/exchanges";
import type { CreateExchangeInput } from "@/types/backend";

export default function CreateExchange() {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [giftBudget, setGiftBudget] = useState("500");
  const [currency, setCurrency] = useState("INR");
  const [maxParticipants, setMaxParticipants] = useState("10");
  const [exchangeDate, setExchangeDate] = useState("");
  const [registrationDeadline, setRegistrationDeadline] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [invitationCode, setInvitationCode] = useState("");
  const [createdExchangeName, setCreatedExchangeName] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (Number(giftBudget) <= 0) {
      setError("Please enter a valid gift budget.");
      return;
    }

    if (Number(maxParticipants) < 3) {
      setError("An exchange must have at least 3 participants.");
      return;
    }

    if (
      exchangeDate &&
      registrationDeadline &&
      registrationDeadline > exchangeDate
    ) {
      setError("The registration deadline must be before the exchange date.");
      return;
    }

    const input: CreateExchangeInput = {
      name: name.trim(),
      description: description.trim() || null,
      giftBudget: Number(giftBudget),
      currency,
      maxParticipants: Number(maxParticipants),
      exchangeDate: exchangeDate || null,
      registrationDeadline: registrationDeadline || null,
    };

    try {
      setLoading(true);

      const result = await createExchange(input);

      if (!result.success) {
        setError(result.error.message);
        return;
      }

      setInvitationCode(result.data.invitationCode);
      setCreatedExchangeName(result.data.exchange.name);
    } catch {
      setError("Something went wrong while creating your exchange. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copyInvitationCode() {
    try {
      await navigator.clipboard.writeText(invitationCode);
    } catch {
      setError("Unable to copy the invitation code. Please copy it manually.");
    }
  }

  if (invitationCode) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-green-950 px-5 py-12 text-white">
        <div className="mx-auto max-w-xl rounded-3xl border border-white/15 bg-white/10 p-8 text-center shadow-2xl backdrop-blur-lg">
          <div className="mb-4 text-5xl">🎄</div>

          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-green-200">
            Exchange created!
          </p>

          <h1 className="mb-3 text-3xl font-bold">
            Let the gifting begin!
          </h1>

          <p className="mb-8 text-white/75">
            Your exchange, <strong>{createdExchangeName}</strong>, is ready.
            Share this invitation code with your participants.
          </p>

          <div className="rounded-2xl border border-dashed border-white/40 bg-black/20 p-6">
            <p className="mb-3 text-xs uppercase tracking-widest text-white/60">
              Your invitation code
            </p>

            <p className="break-all text-3xl font-extrabold tracking-[0.2em]">
              {invitationCode}
            </p>

            <button
              type="button"
              onClick={copyInvitationCode}
              className="mt-5 rounded-xl bg-white px-6 py-3 font-semibold text-red-900 transition hover:bg-green-100"
            >
              Copy invitation code
            </button>
          </div>

          {error && (
            <p className="mt-4 text-sm text-red-200">{error}</p>
          )}

          <Link
            href="/dashboard"
            className="mt-8 inline-block rounded-xl bg-green-600 px-7 py-3 font-semibold transition hover:bg-green-500"
          >
            Go to Dashboard
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-red-950 via-red-900 to-green-950 px-5 py-10 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/dashboard"
          className="mb-8 inline-flex items-center gap-2 text-sm text-white/70 transition hover:text-white"
        >
          <span aria-hidden="true">←</span> Back to Dashboard
        </Link>

        <div className="rounded-3xl border border-white/15 bg-white/10 p-6 shadow-2xl backdrop-blur-lg sm:p-9">
          <div className="mb-7 text-center">
            <div className="mb-3 text-4xl">🎅</div>

            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-green-200">
              Spread some Christmas cheer
            </p>

            <h1 className="text-3xl font-bold sm:text-4xl">
              Create an Exchange
            </h1>

            <p className="mt-3 text-sm text-white/70">
              Set up your Secret Santa exchange and invite your friends!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="name" className="mb-2 block text-sm font-medium">
                Exchange Name *
              </label>
              <input
                id="name"
                type="text"
                required
                maxLength={100}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Christmas 2026"
                className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-green-300"
              />
            </div>

            <div>
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-medium"
              >
                Description
              </label>
              <textarea
                id="description"
                rows={3}
                maxLength={500}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Tell everyone a little about your exchange..."
                className="w-full resize-y rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white outline-none placeholder:text-white/40 focus:border-green-300"
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="giftBudget"
                  className="mb-2 block text-sm font-medium"
                >
                  Gift Budget *
                </label>
                <input
                  id="giftBudget"
                  type="number"
                  required
                  min="1"
                  step="1"
                  value={giftBudget}
                  onChange={(event) => setGiftBudget(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white outline-none focus:border-green-300"
                />
              </div>

              <div>
                <label
                  htmlFor="currency"
                  className="mb-2 block text-sm font-medium"
                >
                  Currency *
                </label>
                <select
                  id="currency"
                  value={currency}
                  onChange={(event) => setCurrency(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-red-950 px-4 py-3 text-white outline-none focus:border-green-300"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="maxParticipants"
                className="mb-2 block text-sm font-medium"
              >
                Maximum Participants *
              </label>
              <input
                id="maxParticipants"
                type="number"
                required
                min="3"
                step="1"
                value={maxParticipants}
                onChange={(event) => setMaxParticipants(event.target.value)}
                className="w-full rounded-xl border border-white/20 bg-black/20 px-4 py-3 text-white outline-none focus:border-green-300"
              />
              <p className="mt-1 text-xs text-white/50">
                Set the maximum number of people who can join.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="exchangeDate"
                  className="mb-2 block text-sm font-medium"
                >
                  Exchange Date
                </label>
                <input
                  id="exchangeDate"
                  type="date"
                  value={exchangeDate}
                  onChange={(event) => setExchangeDate(event.target.value)}
                  className="w-full rounded-xl border border-white/20 bg-black/20 px-3 py-3 text-white outline-none focus:border-green-300"
                />
              </div>

              <div>
                <label
                  htmlFor="registrationDeadline"
                  className="mb-2 block text-sm font-medium"
                >
                  Registration Deadline
                </label>
                <input
                  id="registrationDeadline"
                  type="date"
                  value={registrationDeadline}
                  onChange={(event) =>
                    setRegistrationDeadline(event.target.value)
                  }
                  className="w-full rounded-xl border border-white/20 bg-black/20 px-3 py-3 text-white outline-none focus:border-green-300"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl border border-red-300/30 bg-red-500/15 p-3 text-sm text-red-100"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-green-600 px-6 py-4 font-bold text-white shadow-lg transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating your exchange..." : "🎁 Create Exchange"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
