
export default function CreateExchange() {
  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-3xl">

        <a
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </a>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            Spread some Christmas magic
          </p>
          <h1 className="mb-3 text-4xl font-bold">
            Create an Exchange 🎁
          </h1>
          <p className="text-[#76545a]">
            Set up your Secret Santa event and invite your favourite people.
          </p>
        </section>

        <form className="space-y-6 rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Exchange Name
            </label>
            <input
              type="text"
              placeholder="e.g. Office Christmas Party"
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Event Description
            </label>
            <textarea
              rows={3}
              placeholder="Tell everyone a little about your exchange..."
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Gift Budget (₹)
              </label>
              <input
                type="number"
                min="1"
                placeholder="e.g. 500"
                className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Maximum Participants
              </label>
              <input
                type="number"
                min="2"
                placeholder="e.g. 20"
                className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Gift Exchange Date
            </label>
            <input
              type="date"
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold">
              Registration Deadline
            </label>
            <input
              type="date"
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </div>

          {/* Invitation Methods */}
          <div className="border-t border-[#eadbd5] pt-6">
            <h2 className="mb-2 text-xl font-bold">
              Invite Participants ✉️
            </h2>

            <p className="mb-5 text-sm text-[#76545a]">
              Choose how people can join your Secret Santa exchange.
              You can use both methods!
            </p>

            <div className="space-y-4">

              <label className="flex cursor-pointer gap-3 rounded-2xl border-2 border-[#8b2638] bg-[#fff8f0] p-4">
                <input
                  type="radio"
                  name="primaryInvitation"
                  value="link"
                  defaultChecked
                  className="mt-1 accent-[#8b2638]"
                />
                <div>
                  <span className="font-semibold">
                    🔗 Share invitation link / code
                  </span>
                  <p className="mt-1 text-sm text-[#76545a]">
                    Generate a unique link and code that you can share
                    through WhatsApp, Teams, or anywhere else.
                  </p>
                  <span className="mt-2 inline-block text-xs font-semibold text-[#8b2638]">
                    RECOMMENDED
                  </span>
                </div>
              </label>

              <label className="flex cursor-pointer gap-3 rounded-2xl border border-[#e5c9c2] p-4">
                <input
                  type="checkbox"
                  name="emailInvitations"
                  defaultChecked
                  className="mt-1 accent-[#8b2638]"
                />
                <div>
                  <span className="font-semibold">
                    📧 Also send email invitations
                  </span>
                  <p className="mt-1 text-sm text-[#76545a]">
                    Invite participants directly through their email
                    addresses.
                  </p>
                </div>
              </label>

            </div>
          </div>

          <button
            type="button"
            className="w-full rounded-xl bg-[#6f1d2c] px-6 py-4 font-semibold text-white transition hover:bg-[#8b2638]"
          >
            Create Secret Santa Exchange 🎄
          </button>

          <p className="text-center text-xs text-[#98777b]">
            You can manage invitations after creating your exchange.
          </p>

        </form>
      </div>
    </main>
  );
}
