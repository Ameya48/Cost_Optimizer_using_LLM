"use client";

import React from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { LeverName } from "@/lib/engine";

interface LeverChartProps {
  savingsByLever: Record<LeverName, number>;
}

const LEVER_LABELS: Record<LeverName, string> = {
  downgrade: "Downgrade",
  routing: "Routing",
  caching: "Caching",
  batch: "Batch",
  committed: "Committed",
};

export function LeverChart({ savingsByLever }: LeverChartProps) {
  const data = (Object.keys(LEVER_LABELS) as LeverName[]).map((key) => ({
    name: LEVER_LABELS[key],
    savings: Number(savingsByLever[key].toFixed(2)),
  }));

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-6">
      <h2 className="text-lg font-semibold text-zinc-100">
        Monthly Savings by Lever
      </h2>
      <p className="mt-1 text-sm text-zinc-400">
        Each lever is applied sequentially to the remaining spend—no double
        counting.
      </p>
      <div className="mt-6 h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
            <XAxis dataKey="name" stroke="#a1a1aa" fontSize={12} />
            <YAxis
              stroke="#a1a1aa"
              fontSize={12}
              tickFormatter={(v) => `$${v}`}
            />
            <Tooltip
              formatter={(value) => [`$${Number(value).toFixed(2)}/mo`, "Savings"]}
              contentStyle={{
                backgroundColor: "#09090b",
                borderColor: "#27272a",
                color: "#f4f4f5",
              }}
            />
            <Bar dataKey="savings" fill="#34d399" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
