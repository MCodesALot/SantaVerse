
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { generateDraw } from "@/app/actions/exchanges";

interface GenerateDrawButtonProps {
  exchangeId: string;
  isRegeneration?: boolean;
}

export default function GenerateDrawButton({
  exchangeId,
  isRegeneration = false,
}: GenerateDrawButtonProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);

  async function handleGenerateDraw() {
    setMessage("");
    setIsError(false);

    try {
      const result = await generateDraw({ exchangeId });

      if (!result.success) {
        setIsError(true);
        setMessage(result.error.message);
        return;
      }

      const { assignmentCount, regenerated } = result.data;

      setMessage(
        `${regenerated ? "Draw regenerated" : "Draw generated"} successfully! ${assignmentCount} assignments created.`
      );

      router.refresh();
    } catch {
      setIsError(true);
      setMessage("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={() => startTransition(handleGenerateDraw)}
        disabled={isPending}
        className="rounded-xl bg-[#8b2638] px-7 py-3 font-semibold text-white transition hover:bg-[#6f1d2c] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Generating Draw..."
          : isRegeneration
            ? "Regenerate Draw"
            : "Generate Draw"}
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
