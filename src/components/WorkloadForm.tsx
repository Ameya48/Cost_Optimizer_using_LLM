"use client";

import React, { useEffect, useState } from "react";
import {
  PROVIDERS,
  ProviderId,
  getModelsByProvider,
} from "@/data/models";
import {
  QUALITY_REQUIREMENT_LABELS,
  QualityRequirement,
  TASK_TYPE_LABELS,
  TaskType,
} from "@/data/tiers";
import { WorkloadLineInput } from "@/lib/engine";
import { workloadFormSchema } from "@/lib/workload-schema";

const STORAGE_KEY = "meterline_workload_v1";

function createDefaultLine(index: number): WorkloadLineInput {
  return {
    id: `line-${index}-${Date.now()}`,
    provider: "openai",
    modelId: "gpt-4o",
    requestsPerMonth: 500_000,
    avgInputTokens: 1200,
    avgOutputTokens: 300,
    taskType: "chat",
    qualityRequirement: "good_enough",
    repeatedPrefixShare: 0.4,
    batchableShare: 0.25,
  };
}

interface WorkloadFormProps {
  onSubmit: (lines: WorkloadLineInput[]) => void;
}

export function WorkloadForm({ onSubmit }: WorkloadFormProps) {
  const [lines, setLines] = useState<WorkloadLineInput[]>([
    {
      id: "line-1",
      provider: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 500_000,
      avgInputTokens: 1200,
      avgOutputTokens: 300,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.4,
      batchableShare: 0.25,
    },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          const result = workloadFormSchema.safeParse(parsed);
          if (result.success) {
            setLines(result.data);
          }
        }
      } catch {
        // Ignore malformed localStorage
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // Ignore storage quota errors
    }
  }, [lines, hydrated]);

  function updateLine<K extends keyof WorkloadLineInput>(
    index: number,
    field: K,
    value: WorkloadLineInput[K]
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

  function addLine() {
    setLines((prev) => [...prev, createDefaultLine(prev.length + 1)]);
  }

  function removeLine(index: number) {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const parsed = workloadFormSchema.safeParse(lines);
    if (!parsed.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const pathKey = issue.path.join(".");
        if (!fieldErrors[pathKey]) {
          fieldErrors[pathKey] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }
    setErrors({});
    onSubmit(parsed.data);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="space-y-6">
        {lines.map((line, index) => {
          const providerModels = getModelsByProvider(line.provider);
          const reqError = errors[`${index}.requestsPerMonth`];
          const inError = errors[`${index}.avgInputTokens`];
          const outError = errors[`${index}.avgOutputTokens`];

          return (
            <fieldset
              key={line.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-sm"
            >
              <div className="mb-4 flex items-center justify-between gap-4">
                <legend className="text-sm font-semibold uppercase tracking-wider text-zinc-300">
                  Workload Line {index + 1}
                </legend>
                {lines.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(index)}
                    className="rounded-md border border-zinc-700 px-3 py-1 text-xs font-medium text-zinc-300 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Provider */}
                <div>
                  <label
                    htmlFor={`provider-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Provider
                  </label>
                  <select
                    id={`provider-${index}`}
                    value={line.provider}
                    onChange={(e) =>
                      updateLine(index, "provider", e.target.value as ProviderId)
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  >
                    {PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Model */}
                <div>
                  <label
                    htmlFor={`model-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Model
                  </label>
                  <select
                    id={`model-${index}`}
                    value={line.modelId}
                    onChange={(e) => updateLine(index, "modelId", e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  >
                    {providerModels.map((m) => (
                      <option key={m.modelId} value={m.modelId}>
                        {m.displayName} (${m.inputPerM} / ${m.outputPerM} per 1M)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Task Type */}
                <div>
                  <label
                    htmlFor={`task-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Task Type
                  </label>
                  <select
                    id={`task-${index}`}
                    value={line.taskType}
                    onChange={(e) =>
                      updateLine(index, "taskType", e.target.value as TaskType)
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  >
                    {(Object.keys(TASK_TYPE_LABELS) as TaskType[]).map((t) => (
                      <option key={t} value={t}>
                        {TASK_TYPE_LABELS[t]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Requests / month */}
                <div>
                  <label
                    htmlFor={`requests-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Requests / month
                  </label>
                  <input
                    id={`requests-${index}`}
                    type="number"
                    min={1}
                    value={Number.isNaN(line.requestsPerMonth) ? "" : line.requestsPerMonth}
                    aria-invalid={Boolean(reqError)}
                    aria-describedby={reqError ? `requests-err-${index}` : undefined}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "requestsPerMonth",
                        e.target.value === "" ? NaN : Number(e.target.value)
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  />
                  {reqError && (
                    <p
                      id={`requests-err-${index}`}
                      role="alert"
                      className="mt-1 text-xs text-rose-400"
                    >
                      {reqError}
                    </p>
                  )}
                </div>

                {/* Avg Input Tokens */}
                <div>
                  <label
                    htmlFor={`input-tokens-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Avg input tokens / request
                  </label>
                  <input
                    id={`input-tokens-${index}`}
                    type="number"
                    min={1}
                    value={Number.isNaN(line.avgInputTokens) ? "" : line.avgInputTokens}
                    aria-invalid={Boolean(inError)}
                    aria-describedby={inError ? `input-err-${index}` : undefined}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "avgInputTokens",
                        e.target.value === "" ? NaN : Number(e.target.value)
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  />
                  {inError && (
                    <p
                      id={`input-err-${index}`}
                      role="alert"
                      className="mt-1 text-xs text-rose-400"
                    >
                      {inError}
                    </p>
                  )}
                </div>

                {/* Avg Output Tokens */}
                <div>
                  <label
                    htmlFor={`output-tokens-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Avg output tokens / request
                  </label>
                  <input
                    id={`output-tokens-${index}`}
                    type="number"
                    min={1}
                    value={Number.isNaN(line.avgOutputTokens) ? "" : line.avgOutputTokens}
                    aria-invalid={Boolean(outError)}
                    aria-describedby={outError ? `output-err-${index}` : undefined}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "avgOutputTokens",
                        e.target.value === "" ? NaN : Number(e.target.value)
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
                  />
                  {outError && (
                    <p
                      id={`output-err-${index}`}
                      role="alert"
                      className="mt-1 text-xs text-rose-400"
                    >
                      {outError}
                    </p>
                  )}
                </div>

                {/* Quality Requirement */}
                <div className="sm:col-span-2 lg:col-span-1">
                  <label
                    htmlFor={`quality-${index}`}
                    className="block text-sm font-medium text-zinc-200"
                  >
                    Quality requirement
                  </label>
                  <select
                    id={`quality-${index}`}
                    value={line.qualityRequirement}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "qualityRequirement",
                        e.target.value as QualityRequirement
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40"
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

                {/* Repeated-prefix share slider */}
                <div>
                  <label
                    htmlFor={`prefix-${index}`}
                    className="flex items-center justify-between text-sm font-medium text-zinc-200"
                  >
                    <span>Repeated-prefix share</span>
                    <span className="font-mono text-emerald-400">
                      {Math.round(line.repeatedPrefixShare * 100)}%
                    </span>
                  </label>
                  <input
                    id={`prefix-${index}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.repeatedPrefixShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "repeatedPrefixShare",
                        Number(e.target.value) / 100
                      )
                    }
                    className="mt-3 w-full accent-emerald-400"
                  />
                </div>

                {/* Batchable share slider */}
                <div>
                  <label
                    htmlFor={`batch-${index}`}
                    className="flex items-center justify-between text-sm font-medium text-zinc-200"
                  >
                    <span>Can wait 24h (batchable)</span>
                    <span className="font-mono text-emerald-400">
                      {Math.round(line.batchableShare * 100)}%
                    </span>
                  </label>
                  <input
                    id={`batch-${index}`}
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={Math.round(line.batchableShare * 100)}
                    onChange={(e) =>
                      updateLine(
                        index,
                        "batchableShare",
                        Number(e.target.value) / 100
                      )
                    }
                    className="mt-3 w-full accent-emerald-400"
                  />
                </div>
              </div>
            </fieldset>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={addLine}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-emerald-400"
        >
          + Add workload line
        </button>

        <button
          type="submit"
          className="rounded-lg bg-emerald-500 px-6 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
        >
          Calculate Cost Report
        </button>
      </div>
    </form>
  );
}
