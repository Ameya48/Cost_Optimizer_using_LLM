import { ImageResponse } from "next/og";
import { getReportBySlug } from "@/lib/supabase-server";
import { LeverName } from "@/lib/engine";

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

function formatUsd(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default async function OgImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getReportBySlug(slug);

  const annualSavings = record
    ? formatUsd(record.results.totalAnnualSavings)
    : "$0";
  const baseline = record
    ? formatUsd(record.results.totalBaselineMonthly)
    : "$0";
  const optimized = record
    ? formatUsd(record.results.totalOptimizedMonthly)
    : "$0";

  let topLever = "committed";
  if (record) {
    const entries = Object.entries(record.results.savingsByLever) as [
      LeverName,
      number,
    ][];
    entries.sort((a, b) => b[1] - a[1]);
    topLever = entries[0]?.[0] ?? "committed";
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#09090b",
          color: "#f4f4f5",
          padding: "64px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            fontSize: 28,
            fontWeight: 700,
            color: "#34d399",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
          }}
        >
          Meterline · LLM Cost Optimizer
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ fontSize: 32, color: "#a1a1aa" }}>
            Estimated Annual Savings
          </div>
          <div
            style={{
              fontSize: 96,
              fontWeight: 800,
              color: "#34d399",
              lineHeight: 1,
            }}
          >
            {annualSavings}/yr
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 28,
            color: "#d4d4d8",
            borderTop: "1px solid #27272a",
            paddingTop: "28px",
          }}
        >
          <div>
            Spend: {baseline}/mo → {optimized}/mo
          </div>
          <div>Top lever: {topLever}</div>
        </div>
      </div>
    ),
    size
  );
}
