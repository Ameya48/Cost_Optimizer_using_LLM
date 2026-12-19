import { describe, expect, it } from "vitest";
import { IntakeResultSchema } from "@/lib/intake-schema";
import { buildIntakeUserPrompt } from "@/lib/prompts";

describe("IntakeResultSchema", () => {
  it("accepts a valid extracted workload including the brief's example", () => {
    const prompt = buildIntakeUserPrompt(
      "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets."
    );
    expect(prompt).toContain("40k chats a month");

    const result = IntakeResultSchema.safeParse({
      lines: [
        {
          provider: "openai",
          modelId: "gpt-4o",
          requestsPerMonth: 40000,
          avgInputTokens: 2000,
          avgOutputTokens: 300,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.6,
          batchableShare: 0,
          inferred: ["avgInputTokens", "avgOutputTokens", "qualityRequirement"],
        },
        {
          provider: "openai",
          modelId: "gpt-4o-mini",
          requestsPerMonth: 200000,
          avgInputTokens: 500,
          avgOutputTokens: 50,
          taskType: "classification_extraction",
          qualityRequirement: "cheapest_that_works",
          repeatedPrefixShare: 0.2,
          batchableShare: 1.0,
          inferred: ["modelId", "avgInputTokens", "avgOutputTokens"],
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects negative tokens", () => {
    const result = IntakeResultSchema.safeParse({
      lines: [
        {
          provider: "openai",
          modelId: "gpt-4o",
          requestsPerMonth: 1000,
          avgInputTokens: -50,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.2,
          batchableShare: 0.1,
          inferred: [],
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rejects share above 1", () => {
    const result = IntakeResultSchema.safeParse({
      lines: [
        {
          provider: "openai",
          modelId: "gpt-4o",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "chat",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 1.5,
          batchableShare: 0.1,
          inferred: [],
        },
      ],
    });
    expect(result.success).toBe(false);
  });

  it("rejects unknown taskType and missing required fields", () => {
    const badTask = IntakeResultSchema.safeParse({
      lines: [
        {
          provider: "openai",
          modelId: "gpt-4o",
          requestsPerMonth: 1000,
          avgInputTokens: 500,
          avgOutputTokens: 100,
          taskType: "unknown_task",
          qualityRequirement: "good_enough",
          repeatedPrefixShare: 0.2,
          batchableShare: 0.1,
          inferred: [],
        },
      ],
    });
    expect(badTask.success).toBe(false);

    const missingFields = IntakeResultSchema.safeParse({
      lines: [{ provider: "openai" }],
    });
    expect(missingFields.success).toBe(false);
  });
});
