"use client";

import React, { useState } from "react";
import { OptimizationReport } from "@/lib/engine";
import { getSavingsThresholdState } from "@/lib/workload-schema";
import { LeverChart } from "@/components/LeverChart";

interface ResultsViewProps {
  report: OptimizationReport;
  onEdit: () => void;
}

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export function ResultsView({ report, onEdit }: ResultsViewProps) {
  const [priceAlertEmail, setPriceAlertEmail] = useState("");
  const [alertSubmitted, setAlertSubmitted] = useState(false);

  const thresholdState = getSavingsThresholdState(report.totalMonthlySavings);

  function handleAlertSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!priceAlertEmail.trim()) return;
    setAlertSubmitted(true);
  }

  return (
    <section className="space-y-8" aria-label="Cost optimization results">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Instant Cost Report
          </p>
          <h2 className="mt-1 text-2xl font-semibold text-zinc-100">
            Your LLM Spend Breakdown
          </h2>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          ← Edit workload
        </button>
      </div>

      {/* Headline numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
          <p className="text-sm text-zinc-400">Current monthly spend</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-zinc-100">
            {formatUsd(report.totalBaselineMonthly)}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
          <p className="text-sm text-zinc-400">Optimised monthly spend</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-emerald-400">
            {formatUsd(report.totalOptimizedMonthly)}
          </p>
        </div>
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-6">
          <p className="text-sm text-emerald-300">Estimated annual savings</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-emerald-400">
            {formatUsd(report.totalAnnualSavings)}
          </p>
        </div>
      </div>

      {/* Honest threshold CTA */}
      {thresholdState === "high" && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-6">
          <h3 className="text-lg font-semibold text-emerald-300">
            You can save {formatUsd(report.totalMonthlySavings)}/month
          </h3>
          <p className="mt-1 text-sm text-zinc-300">
            At your volume, Meterline committed-use capacity locks in a 20%
            discount on top of model, caching, and batch optimizations.
          </p>
          <a
            href="#meterline-cta"
            className="mt-4 inline-block rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          >
            Lock in committed capacity with Meterline
          </a>
        </div>
      )}

      {thresholdState === "low" && (
        <div className="rounded-xl border border-zinc-700 bg-zinc-900/90 p-6">
          <h3 className="text-lg font-semibold text-zinc-100">
            Your stack is already efficient
          </h3>
          <p className="mt-1 text-sm text-zinc-300">
            Your estimated savings are under $50/month (
            {formatUsd(report.totalMonthlySavings)}/month). We won&apos;t
            invent savings—your current model and volume are already well-tuned.
          </p>
          {alertSubmitted ? (
            <p className="mt-4 text-sm font-medium text-emerald-400">
              Got it — we&apos;ll notify {priceAlertEmail} when model prices
              drop for your stack.
            </p>
          ) : (
            <form
              onSubmit={handleAlertSubmit}
              className="mt-4 flex flex-col gap-2 sm:flex-row"
            >
              <label htmlFor="price-drop-email" className="sr-only">
                Email for price drop alerts
              </label>
              <input
                id="price-drop-email"
                type="email"
                required
                placeholder="you@company.com"
                value={priceAlertEmail}
                onChange={(e) => setPriceAlertEmail(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 sm:max-w-xs"
              />
              <button
                type="submit"
                className="rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 hover:bg-zinc-700 focus:outline-none focus:ring-2 focus:ring-emerald-400"
              >
                Tell me when prices drop for my stack
              </button>
            </form>
          )}
        </div>
      )}

      {/* Lever Chart */}
      <LeverChart savingsByLever={report.savingsByLever} />

      {/* Per-line breakdown + Top-3 comparison */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-zinc-100">
          Per-Line Breakdown
        </h3>
        {report.lines.map((line, idx) => (
          <div
            key={line.lineId}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6 space-y-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                  Line {idx + 1}
                </p>
                <p className="mt-1 text-base font-semibold text-zinc-100">
                  {line.currentModel.displayName} ({formatUsd(line.baselineCost)}
                  /mo) → {line.recommendedModel.displayName} (
                  {formatUsd(line.finalCost)}/mo)
                </p>
                <p className="mt-1 text-sm text-zinc-400">
                  {line.summaryReason}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-zinc-400">Line savings</p>
                <p className="text-lg font-semibold text-emerald-400">
                  {formatUsd(line.totalSaving)}/mo
                </p>
              </div>
            </div>

            {/* Top-3 Model Comparison */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Top-3 Eligible Models
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {line.top3Options.map((opt) => (
                  <div
                    key={opt.modelId}
                    className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-zinc-100">
                        {opt.displayName}
                      </span>
                      <span className="rounded bg-zinc-800 px-2 py-0.5 text-xs text-zinc-300">
                        Tier {opt.tier}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-emerald-400">
                      {formatUsd(opt.monthlyCost)}/mo
                    </p>
                    <p className="mt-1 text-xs text-zinc-400">{opt.tradeOff}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Assumptions */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 text-xs text-zinc-400 space-y-1">
        <p className="font-semibold text-zinc-300">Methodology & Assumptions</p>
        <p>
          Lever order: (1) Model Downgrade or 60/40 Routing split (alternatives,
          never additive) → (2) Prompt Caching on repeated prefix → (3) Batch
          API on 24h-deferrable share → (4) Meterline Committed Capacity (flat
          20% off remaining spend).
        </p>
      </div>
    </section>
  );
}
