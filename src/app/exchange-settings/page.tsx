
"use client";

import { useState } from "react";

export default function ExchangeSettings() {
  const [exchangeName, setExchangeName] = useState("Christmas Gift Exchange");
  const [description, setDescription] = useState(
    "Our annual Secret Santa celebration!"
  );
  const [budget, setBudget] = useState("500");
  const [maxParticipants, setMaxParticipants] = useState("20");
  const [exchangeDate, setExchangeDate] = useState("2026-12-25");
  const [deadline, setDeadline] = useState("2026-12-20");
  const [status, setStatus] = useState("Open");
  const [saved, setSaved] = useState(false);

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(true);
  }

  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-4xl">

        <a
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </a>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            Organizer controls
          </p>

          <h1 className="mb-3 text-4xl font-bold">
            Exchange Settings ⚙️
          </h1>

          <p className="text-[#76545a]">
            Manage your event details, registration and invitations.
          </p>
        </section>

        <form onSubmit={handleSave} className="space-y-6">

          {/* Basic Details */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-2xl font-bold">
              📝 Basic Details
            </h2>

            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Exchange Name
                </label>
                <input
                  required
                  value={exchangeName}
                  onChange={(e) => {
                    setExchangeName(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>
            </div>
          </section>

          {/* Gift Settings */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-2xl font-bold">
              🎁 Gift Settings
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Gift Budget (₹)
                </label>
                <input
                  required
                  type="number"
                  min="1"
                  value={budget}
                  onChange={(e) => {
                    setBudget(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Maximum Participants
                </label>
                <input
                  required
                  type="number"
                  min="2"
                  value={maxParticipants}
                  onChange={(e) => {
                    setMaxParticipants(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>
            </div>
          </section>

          {/* Dates */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-6 text-2xl font-bold">
              📅 Important Dates
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Exchange Date
                </label>
                <input
                  required
                  type="date"
                  value={exchangeDate}
                  onChange={(e) => {
                    setExchangeDate(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Registration Deadline
                </label>
                <input
                  required
                  type="date"
                  value={deadline}
                  onChange={(e) => {
                    setDeadline(e.target.value);
                    setSaved(false);
                  }}
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>
            </div>
          </section>

          {/* Exchange Status */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-4 text-2xl font-bold">
              🔔 Exchange Status
            </h2>

            <label className="mb-2 block text-sm font-semibold">
              Current Status
            </label>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setSaved(false);
              }}
              className="w-full rounded-xl border border-[#e5c9c2] bg-white px-4 py-3 outline-none focus:border-[#8b2638]"
            >
              <option>Draft</option>
              <option>Open</option>
              <option>Closed</option>
              <option>Draw Completed</option>
            </select>

            <p className="mt-3 text-xs text-[#98777b]">
              Status changes are currently local previews. Actual
              permissions and status transitions will be enforced by the backend.
            </p>
          </section>

          {/* Save */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <button
              type="submit"
              className="w-full rounded-xl bg-[#6f1d2c] px-6 py-4 font-semibold text-white transition hover:bg-[#8b2638]"
            >
              Save Exchange Settings
            </button>

            {saved && (
              <p className="mt-4 text-center text-sm font-semibold text-green-700">
                ✓ Settings saved in this page session!
              </p>
            )}
          </section>

        </form>

        {/* Danger Zone */}
        <section className="mt-6 rounded-3xl border border-red-200 bg-white p-8">
          <h2 className="mb-3 text-xl font-bold text-red-700">
            Danger Zone
          </h2>

          <p className="mb-5 text-sm text-[#76545a]">
            Cancelling an exchange may affect everyone who has joined.
            This action will require confirmation and backend authorization.
          </p>

          <button
            type="button"
            disabled
            className="rounded-xl border border-red-300 px-6 py-3 text-sm font-semibold text-red-400 opacity-60"
          >
            Cancel Exchange (Coming Soon)
          </button>
        </section>

      </div>
    </main>
  );
}
