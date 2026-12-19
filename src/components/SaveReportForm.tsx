"use client";

import React, { useState } from "react";
import { OptimizationReport, WorkloadLineInput } from "@/lib/engine";

interface SaveReportFormProps {
  workload: WorkloadLineInput[];
  report: OptimizationReport;
}

export function SaveReportForm({ workload, report }: SaveReportFormProps) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [spendBand, setSpendBand] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          company: company || undefined,
          role: role || undefined,
          spendBand: spendBand || undefined,
          website,
          workload,
          results: report,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        reason?: string;
        slug?: string | null;
        reportUrl?: string;
      };
      if (!res.ok || !data.ok) {
        setError(data.reason ?? "Could not save report.");
        return;
      }
      setSavedUrl(data.reportUrl ?? "/");
    } catch {
      setError("Network error while saving report.");
    } finally {
      setSubmitting(false);
    }
  }

  if (savedUrl) {
    return (
      <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/20 p-6 space-y-2">
        <h3 className="text-base font-semibold text-emerald-300">
          Report saved &amp; emailed
        </h3>
        <p className="text-sm text-zinc-300">
          Shareable public link (no email or company shown):{" "}
          <a
            href={savedUrl}
            className="font-mono text-emerald-400 underline break-all"
          >
            {savedUrl}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-4"
    >
      <div>
        <h3 className="text-lg font-semibold text-zinc-100">
          Save &amp; Share This Report
        </h3>
        <p className="mt-1 text-sm text-zinc-400">
          Get a permanent, shareable URL and a copy in your inbox. Your email
          and company are never shown on the public link.
        </p>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="lead-website">Website</label>
        <input
          id="lead-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="lead-email"
            className="block text-sm font-medium text-zinc-200"
          >
            Work email *
          </label>
          <input
            id="lead-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          />
        </div>

        <div>
          <label
            htmlFor="lead-company"
            className="block text-sm font-medium text-zinc-200"
          >
            Company (optional)
          </label>
          <input
            id="lead-company"
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            placeholder="Acme AI"
            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          />
        </div>

        <div>
          <label
            htmlFor="lead-role"
            className="block text-sm font-medium text-zinc-200"
          >
            Role (optional)
          </label>
          <input
            id="lead-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="VP Engineering"
            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          />
        </div>

        <div>
          <label
            htmlFor="lead-spend"
            className="block text-sm font-medium text-zinc-200"
          >
            Monthly LLM spend band (optional)
          </label>
          <select
            id="lead-spend"
            value={spendBand}
            onChange={(e) => setSpendBand(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
          >
            <option value="">Prefer not to say</option>
            <option value="<500">Under $500/mo</option>
            <option value="500-5000">$500 – $5,000/mo</option>
            <option value="5000-25000">$5,000 – $25,000/mo</option>
            <option value="25000+">$25,000+/mo</option>
          </select>
        </div>
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-400">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-50"
      >
        {submitting ? "Saving..." : "Email & Save Shareable Report"}
      </button>
    </form>
  );
}
