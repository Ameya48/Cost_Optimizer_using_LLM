import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getReportBySlug } from "@/lib/supabase-server";

export const instant = false;

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: amount >= 100 ? 0 : 2,
  }).format(amount);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getReportBySlug(slug);
  if (!record) {
    return {
      title: "Report Not Found | Meterline",
    };
  }

  const annual = formatUsd(record.results.totalAnnualSavings);
  const title = `Save ${annual}/year on LLM API spend | Meterline`;
  const description = `Current: ${formatUsd(record.results.totalBaselineMonthly)}/mo → Optimised: ${formatUsd(record.results.totalOptimizedMonthly)}/mo.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicReportPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getReportBySlug(slug);

  if (!record) {
    notFound();
  }

  const { results, workload } = record;

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-zinc-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
              Meterline Public Report
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">
              LLM Cost Optimization Summary
            </h1>
          </div>
          <Link
            href="/"
            className="rounded-lg bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-zinc-950 hover:bg-emerald-400"
          >
            Analyse your own workload
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
            <p className="text-sm text-zinc-400">Current monthly spend</p>
            <p className="mt-2 text-3xl font-semibold text-zinc-100">
              {formatUsd(results.totalBaselineMonthly)}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
            <p className="text-sm text-zinc-400">Optimised monthly spend</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-400">
              {formatUsd(results.totalOptimizedMonthly)}
            </p>
          </div>
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-6">
            <p className="text-sm text-emerald-300">Estimated annual savings</p>
            <p className="mt-2 text-3xl font-semibold text-emerald-400">
              {formatUsd(results.totalAnnualSavings)}
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-zinc-100">
            Workload Lines
          </h2>
          {results.lines.map((line, idx) => {
            const inputLine = workload[idx];
            return (
              <div
                key={line.lineId}
                className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-zinc-100">
                    {line.currentModel.displayName} →{" "}
                    {line.recommendedModel.displayName}
                  </p>
                  <p className="text-sm font-semibold text-emerald-400">
                    Save {formatUsd(line.totalSaving)}/mo
                  </p>
                </div>
                {inputLine && (
                  <p className="text-xs text-zinc-400">
                    {inputLine.requestsPerMonth.toLocaleString()} requests/mo ·{" "}
                    {inputLine.avgInputTokens} in / {inputLine.avgOutputTokens}{" "}
                    out tokens
                  </p>
                )}
                <p className="text-sm text-zinc-300">{line.summaryReason}</p>
              </div>
            );
          })}
        </div>
      </div>
    </main>
  );
}
