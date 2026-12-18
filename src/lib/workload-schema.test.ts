import { describe, expect, it } from "vitest";
import {
  getSavingsThresholdState,
  workloadFormSchema,
} from "@/lib/workload-schema";
import { optimizeWorkloadLine } from "@/lib/engine";

describe("workloadFormSchema", () => {
  it("accepts a valid workload line", () => {
    const result = workloadFormSchema.safeParse([
      {
        id: "line-1",
        provider: "openai",
        modelId: "gpt-4o",
        requestsPerMonth: 100_000,
        avgInputTokens: 1000,
        avgOutputTokens: 200,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.5,
        batchableShare: 0.2,
      },
    ]);
    expect(result.success).toBe(true);
  });

  it("rejects non-positive requestsPerMonth", () => {
    const result = workloadFormSchema.safeParse([
      {
        id: "line-1",
        provider: "openai",
        modelId: "gpt-4o",
        requestsPerMonth: 0,
        avgInputTokens: 1000,
        avgOutputTokens: 200,
        taskType: "chat",
        qualityRequirement: "good_enough",
        repeatedPrefixShare: 0.5,
        batchableShare: 0.2,
      },
    ]);
    expect(result.success).toBe(false);
  });
});

describe("getSavingsThresholdState", () => {
  it("returns high for > $1,000, low for < $50, and moderate in between", () => {
    expect(getSavingsThresholdState(1000.01)).toBe("high");
    expect(getSavingsThresholdState(500)).toBe("moderate");
    expect(getSavingsThresholdState(49.99)).toBe("low");
  });
});

describe("optimizeWorkloadLine", () => {
  it("never double-counts lever savings", () => {
    const res = optimizeWorkloadLine({
      id: "line-1",
      provider: "openai",
      modelId: "gpt-4o",
      requestsPerMonth: 1_000_000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: "chat",
      qualityRequirement: "good_enough",
      repeatedPrefixShare: 0.5,
      batchableShare: 0.4,
    });
    const sumSavings = res.steps.reduce((acc, s) => acc + s.saving, 0);
    expect(sumSavings + res.finalCost).toBeCloseTo(res.baselineCost, 6);
  });
});
