"use client";

import Link from "next/link";
import { useState } from "react";
import { cardClass, Notice, primaryButton } from "@/components/ui";
import { errorMessage } from "@/lib/client-api";

/** Confirms on a press rather than on load, because mail scanners open links by themselves. */
export function ConfirmEmail({ token }: { token: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const confirm = async () => {
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/settings/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      setState("done");
    } catch (err) {
      setError(errorMessage(err));
      setState("idle");
    }
  };

  return (
    <div className={`${cardClass} mx-auto max-w-md space-y-4 p-8 text-center`}>
      <h1 className="text-xl font-semibold text-white">
        {state === "done" ? "Email confirmed" : "Get your alerts by email"}
      </h1>
      <p className="text-gray-400">
        {state === "done"
          ? "Alerts set to email will arrive at this address."
          : "Confirm that this address is yours."}
      </p>
      {error && <Notice tone="error">{error}</Notice>}
      {state === "done" ? (
        <Link href="/alerts" className={`${primaryButton} inline-block`}>
          Go to alerts
        </Link>
      ) : (
        <button onClick={confirm} disabled={!token || state === "busy"} className={primaryButton}>
          {state === "busy" ? "Confirming..." : "Confirm email"}
        </button>
      )}
    </div>
  );
}
