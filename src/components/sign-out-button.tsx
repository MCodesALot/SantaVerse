
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { getAmplifyClient } from "@/amplify-config";

export default function SignOutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSignOut() {
    setError("");
    setLoading(true);

    try {
      const result = await getAmplifyClient().auth.signOut();

      if (result.error) {
        setError("Unable to sign out. Please try again.");
        return;
      }

      router.replace("/login");
      router.refresh();
    } catch {
      setError("Something went wrong while signing out.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handleSignOut}
        disabled={loading}
        className="rounded-full border border-[#6f1d2c] px-5 py-2 text-sm font-medium hover:bg-[#6f1d2c] hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Logging out..." : "Log out"}
      </button>

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
