
import Link from "next/link";

export default function Wishlist() {
  return (
    <main className="min-h-screen bg-[#fff8f0] px-6 py-10 text-[#3b1720]">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/dashboard"
          className="text-sm font-medium text-[#8b2638] hover:underline"
        >
          ← Back to Dashboard
        </Link>

        <section className="mb-8 mt-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-[#a34b56]">
            A little hint for your Santa
          </p>
          <h1 className="mb-3 text-4xl font-bold">
            My Wishlist 🎁
          </h1>
          <p className="text-[#76545a]">
            Share your interests and gift ideas to help your Secret Santa
            find something you&apos;ll love.
          </p>
        </section>

        <div className="space-y-6">
          {/* Gift Ideas */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-2 text-2xl font-bold">
              🎁 Gift Ideas
            </h2>
            <p className="mb-5 text-sm text-[#76545a]">
              What would you love to receive?
            </p>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Gift name (e.g. A novel, headphones)"
                className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
              />

              <textarea
                rows={2}
                placeholder="Add details, links, colours, or preferences..."
                className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
              />

              <button
                type="button"
                className="rounded-xl bg-[#6f1d2c] px-6 py-3 font-semibold text-white hover:bg-[#8b2638]"
              >
                + Add Gift Idea
              </button>
            </div>
          </section>

          {/* Interests */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-2 text-2xl font-bold">
              ✨ My Interests
            </h2>
            <p className="mb-5 text-sm text-[#76545a]">
              Help your Santa get to know your interests.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. Reading, baking, music, travelling, gaming..."
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </section>

          {/* Preferences */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-2 text-2xl font-bold">
              💝 Gift Preferences
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Favourite Colours
                </label>
                <input
                  type="text"
                  placeholder="e.g. Blue, lavender, black..."
                  className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Preferred Gift Category
                </label>
                <select
                  defaultValue=""
                  className="w-full rounded-xl border border-[#e5c9c2] bg-white px-4 py-3 outline-none focus:border-[#8b2638]"
                >
                  <option value="" disabled>Select a category</option>
                  <option>Books and Stationery</option>
                  <option>Technology and Gadgets</option>
                  <option>Food and Snacks</option>
                  <option>Home and Lifestyle</option>
                  <option>Fashion and Accessories</option>
                  <option>Experiences</option>
                  <option>Anything thoughtful!</option>
                </select>
              </div>
            </div>
          </section>

          {/* Things to Avoid */}
          <section className="rounded-3xl border border-[#eadbd5] bg-white p-8 shadow-sm">
            <h2 className="mb-2 text-2xl font-bold">
              🚫 Things to Avoid
            </h2>
            <p className="mb-5 text-sm text-[#76545a]">
              Mention anything you would prefer not to receive.
            </p>

            <textarea
              rows={3}
              placeholder="e.g. Strong fragrances, chocolates, certain colours..."
              className="w-full rounded-xl border border-[#e5c9c2] px-4 py-3 outline-none focus:border-[#8b2638]"
            />
          </section>

          {/* Save */}
          <button
            type="button"
            className="w-full rounded-xl bg-[#6f1d2c] px-6 py-4 font-semibold text-white transition hover:bg-[#8b2638]"
          >
            Save My Wishlist ❤️
          </button>

          <p className="text-center text-xs text-[#98777b]">
            Your wishlist will only be shared with your assigned Secret Santa.
          </p>
        </div>
      </div>
    </main>
  );
}
