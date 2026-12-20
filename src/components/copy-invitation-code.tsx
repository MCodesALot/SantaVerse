
"use client";

import { useState } from "react";

interface CopyInvitationCodeProps {
  invitationCode: string;
}

export default function CopyInvitationCode({
  invitationCode,
}: CopyInvitationCodeProps) {
  const [message, setMessage] = useState("");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(invitationCode);
      setMessage("Invitation code copied!");
    } catch {
      setMessage("Unable to copy. Please copy the code manually.");
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-3">
      <code className="rounded-xl bg-white/15 px-4 py-3 text-lg font-bold tracking-widest">
        {invitationCode}
      </code>

      <button
        type="button"
        onClick={handleCopy}
        className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#6f1d2c] hover:bg-[#fff0e8]"
      >
        Copy Code
      </button>

      <p aria-live="polite" className="text-sm text-[#f5dfe1]">
        {message}
      </p>
    </div>
  );
}
