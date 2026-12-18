"use client";

import React, { useState } from "react";
import { WorkloadForm } from "@/components/WorkloadForm";
import { ResultsView } from "@/components/ResultsView";
import {
  OptimizationReport,
  WorkloadLineInput,
  optimizeWorkload,
} from "@/lib/engine";

export default function Home() {
  const [report, setReport] = useState<OptimizationReport | null>(null);

  function handleCalculate(lines: WorkloadLineInput[]) {
    const result = optimizeWorkload(lines);
    setReport(result);
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-10">
        <header className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            Meterline
          </p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            LLM Cost Optimizer
          </h1>
          <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
            Describe your LLM workload below to get a deterministic,
            line-by-line cost breakdown—no login required.
          </p>
        </header>

        {report ? (
          <ResultsView report={report} onEdit={() => setReport(null)} />
        ) : (
          <WorkloadForm onSubmit={handleCalculate} />
        )}
      </div>
    </main>
  );
}
