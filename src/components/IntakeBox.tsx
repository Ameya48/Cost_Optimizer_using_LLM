"use client";

import React, { useState } from "react";
import { IntakeLine } from "@/lib/intake-schema";

interface IntakeBoxProps {
  onExtracted: (lines: IntakeLine[]) => void;
  onFallbackToManual: (reason: string) => void;
}

export function IntakeBox({ onExtracted, onFallbackToManual }: IntakeBoxProps) {
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleExtract(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as
        | { ok: true; data: { lines: IntakeLine[] } }
        | { ok: false; reason?: string };

      if (!res.ok || !data.ok) {
        onFallbackToManual(
          ("reason" in data && data.reason) ||
            "AI intake failed. Please enter your workload manually."
        );
        return;
      }
      onExtracted(data.data.lines);
    } catch {
      onFallbackToManual(
        "Network error during AI intake. Please enter your workload manually."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleExtract}
      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor="plain-english-intake"
          className="text-sm font-semibold text-zinc-200"
        >
          Describe your LLM workload in plain English (optional)
        </label>
        <span className="text-xs text-zinc-400">
          {description.length}/1500
        </span>
      </div>
      <textarea
        id="plain-english-intake"
        rows={3}
        maxLength={1500}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder='e.g. "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."'
        className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-zinc-400">
          You&apos;ll review and edit every extracted or inferred field before
          anything is calculated.
        </p>
        <button
          type="submit"
          disabled={loading || !description.trim()}
          className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-white disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          {loading ? "Extracting..." : "Extract Workload"}
        </button>
      </div>
    </form>
  );
}
