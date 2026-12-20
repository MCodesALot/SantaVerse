
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { revealDraw } from "@/app/actions/exchanges";

interface RevealDrawButtonProps {
  exchangeId: string;
}

export default function RevealDrawButton({
  exchangeId,
}: RevealDrawButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleRevealDraw() {
    setMessage("");
    setIsError(false);

    try {
      const result = await revealDraw({ exchangeId });

      if (!result.success) {
        setIsError(true);
        setMessage(result.error.message);
        return;
      }

      setMessage("Draw revealed successfully! Participants can now view their assignments.");
      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mt-5">
      <button
        type="button"
        onClick={() => startTransition(handleRevealDraw)}
        disabled={isPending}
        className="rounded-xl bg-[#166534] px-7 py-3 font-semibold text-white transition hover:bg-[#14532d] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Revealing Draw..." : "Reveal Draw"}
      </button>

      {message && (
        <p
          role="status"
          aria-live="polite"
          className={`mt-3 text-sm font-medium ${
            isError ? "text-red-700" : "text-green-700"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
