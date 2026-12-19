"use client";

import React, { useState } from "react";
import { PROVIDERS, ProviderId, getModelsByProvider } from "@/data/models";
import {
  QUALITY_REQUIREMENT_LABELS,
  QualityRequirement,
  TASK_TYPE_LABELS,
  TaskType,
} from "@/data/tiers";
import { WorkloadLineInput } from "@/lib/engine";
import { IntakeLine } from "@/lib/intake-schema";

interface ReviewScreenProps {
  initialLines: IntakeLine[];
  onConfirm: (lines: WorkloadLineInput[]) => void;
  onCancel: () => void;
}

export function ReviewScreen({
  initialLines,
  onConfirm,
  onCancel,
}: ReviewScreenProps) {
  const [lines, setLines] = useState<IntakeLine[]>(initialLines);

  function updateLine<K extends keyof IntakeLine>(
    index: number,
    field: K,
    value: IntakeLine[K]
  ) {
    setLines((prev) =>
      prev.map((line, i) => {
        if (i !== index) return line;
        if (field === "provider") {
          const provider = value as ProviderId;
          const models = getModelsByProvider(provider);
          return {
            ...line,
            provider,
            modelId: models[0]?.modelId ?? line.modelId,
          };
        }
        return { ...line, [field]: value };
      })
    );
  }

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    const workloadLines: WorkloadLineInput[] = lines.map((l, idx) => ({
      id: `intake-${idx + 1}`,
      provider: l.provider,
      modelId: l.modelId,
      requestsPerMonth: l.requestsPerMonth,
      avgInputTokens: l.avgInputTokens,
      avgOutputTokens: l.avgOutputTokens,
      taskType: l.taskType,
      qualityRequirement: l.qualityRequirement,
      repeatedPrefixShare: l.repeatedPrefixShare,
      batchableShare: l.batchableShare,
    }));
    onConfirm(workloadLines);
  }

  return (
    <form onSubmit={handleConfirm} className="space-y-6">
      <div className="rounded-xl border border-amber-500/40 bg-amber-950/20 p-4">
        <h2 className="text-base font-semibold text-amber-300">
          Review Extracted Workload
        </h2>
        <p className="mt-1 text-xs text-zinc-300">
          Fields highlighted in amber were <strong>inferred</strong> because
          they weren&apos;t explicitly stated. Edit any value before calculating.
        </p>
      </div>

      {lines.map((line, index) => {
        const isInferred = (field: IntakeLine["inferred"][number]) =>
          line.inferred.includes(field);
        const providerModels = getModelsByProvider(line.provider);

        return (
          <fieldset
            key={index}
            className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4"
          >
            <legend className="text-sm font-semibold text-zinc-200">
              Extracted Line {index + 1}
            </legend>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Provider
                  {isInferred("provider") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <select
                  value={line.provider}
                  onChange={(e) =>
                    updateLine(index, "provider", e.target.value as ProviderId)
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("provider")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                >
                  {PROVIDERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Model
                  {isInferred("modelId") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <select
                  value={line.modelId}
                  onChange={(e) => updateLine(index, "modelId", e.target.value)}
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("modelId")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                >
                  {providerModels.map((m) => (
                    <option key={m.modelId} value={m.modelId}>
                      {m.displayName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Task Type
                  {isInferred("taskType") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <select
                  value={line.taskType}
                  onChange={(e) =>
                    updateLine(index, "taskType", e.target.value as TaskType)
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("taskType")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                >
                  {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                    <option key={t} value={t}>
                      {TASK_TYPE_LABELS[t]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Requests / month
                  {isInferred("requestsPerMonth") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min={1}
                  value={line.requestsPerMonth}
                  onChange={(e) =>
                    updateLine(index, "requestsPerMonth", Number(e.target.value))
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("requestsPerMonth")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Avg input tokens
                  {isInferred("avgInputTokens") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min={1}
                  value={line.avgInputTokens}
                  onChange={(e) =>
                    updateLine(index, "avgInputTokens", Number(e.target.value))
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("avgInputTokens")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Avg output tokens
                  {isInferred("avgOutputTokens") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <input
                  type="number"
                  min={1}
                  value={line.avgOutputTokens}
                  onChange={(e) =>
                    updateLine(index, "avgOutputTokens", Number(e.target.value))
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("avgOutputTokens")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                />
              </div>

              <div>
                <label className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                  Quality requirement
                  {isInferred("qualityRequirement") && (
                    <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-300">
                      Inferred
                    </span>
                  )}
                </label>
                <select
                  value={line.qualityRequirement}
                  onChange={(e) =>
                    updateLine(
                      index,
                      "qualityRequirement",
                      e.target.value as QualityRequirement
                    )
                  }
                  className={`mt-1 w-full rounded-lg border bg-zinc-950 px-3 py-2 text-sm text-zinc-100 ${
                    isInferred("qualityRequirement")
                      ? "border-amber-500/60"
                      : "border-zinc-700"
                  }`}
                >
                  {(
                    Object.keys(QUALITY_REQUIREMENT_LABELS) as QualityRequirement[]
                  ).map((q) => (
                    <option key={q} value={q}>
                      {QUALITY_REQUIREMENT_LABELS[q]}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </fieldset>
        );
      })}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800"
        >
          Switch to manual form
        </button>
        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
        >
          Confirm & Calculate Cost Report
        </button>
      </div>
    </form>
  );
}
