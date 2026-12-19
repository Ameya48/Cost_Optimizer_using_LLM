"use client";

import React, { useState } from "react";
import { IntakeBox } from "@/components/IntakeBox";
import { ReviewScreen } from "@/components/ReviewScreen";
import { WorkloadForm } from "@/components/WorkloadForm";
import { ResultsView } from "@/components/ResultsView";
import { SaveReportForm } from "@/components/SaveReportForm";
import {
  OptimizationReport,
  WorkloadLineInput,
  optimizeWorkload,
} from "@/lib/engine";
import { IntakeLine } from "@/lib/intake-schema";

export default function Home() {
  const [intakeLines, setIntakeLines] = useState<IntakeLine[] | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [workload, setWorkload] = useState<WorkloadLineInput[] | null>(null);
  const [report, setReport] = useState<OptimizationReport | null>(null);

  function handleCalculate(lines: WorkloadLineInput[]) {
    setWorkload(lines);
    setReport(optimizeWorkload(lines));
    setIntakeLines(null);
    setFallbackNotice(null);
  }

  function handleFallback(reason: string) {
    setIntakeLines(null);
    setFallbackNotice(reason);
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

        {report && workload ? (
          <div className="space-y-8">
            <ResultsView
              report={report}
              onEdit={() => {
                setReport(null);
              }}
            />
            <SaveReportForm workload={workload} report={report} />
          </div>
        ) : intakeLines ? (
          <ReviewScreen
            initialLines={intakeLines}
            onConfirm={handleCalculate}
            onCancel={() => setIntakeLines(null)}
          />
        ) : (
          <div className="space-y-8">
            <IntakeBox
              onExtracted={(lines) => {
                setFallbackNotice(null);
                setIntakeLines(lines);
              }}
              onFallbackToManual={handleFallback}
            />

            {fallbackNotice && (
              <div
                role="status"
                className="rounded-lg border border-amber-500/40 bg-amber-950/20 px-4 py-3 text-sm text-amber-200"
              >
                {fallbackNotice}
              </div>
            )}

            <WorkloadForm onSubmit={handleCalculate} />
          </div>
        )}
      </div>
    </main>
  );
}
