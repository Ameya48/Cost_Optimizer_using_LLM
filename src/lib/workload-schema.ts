import { z } from "zod";

export const providerIdSchema = z.enum([
  "openai",
  "anthropic",
  "google",
  "mistral",
  "deepseek",
  "groq",
]);

export const taskTypeSchema = z.enum([
  "chat",
  "classification_extraction",
  "summarisation",
  "code_generation",
  "rag_qa",
  "agentic",
]);

export const qualityRequirementSchema = z.enum([
  "must_stay_frontier",
  "good_enough",
  "cheapest_that_works",
]);

export const workloadLineSchema = z.object({
  id: z.string().min(1),
  provider: providerIdSchema,
  modelId: z.string().min(1, "Select a model."),
  requestsPerMonth: z
    .number({ error: "Enter a valid number of requests." })
    .int("Requests per month must be a whole number.")
    .min(1, "Requests per month must be at least 1.")
    .max(1_000_000_000, "Requests per month is too large."),
  avgInputTokens: z
    .number({ error: "Enter valid input tokens." })
    .int("Input tokens must be a whole number.")
    .min(1, "Input tokens must be at least 1.")
    .max(2_000_000, "Input tokens cannot exceed 2,000,000."),
  avgOutputTokens: z
    .number({ error: "Enter valid output tokens." })
    .int("Output tokens must be a whole number.")
    .min(1, "Output tokens must be at least 1.")
    .max(200_000, "Output tokens cannot exceed 200,000."),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
});

export const workloadFormSchema = z
  .array(workloadLineSchema)
  .min(1, "Add at least one workload line.");

export type SavingsThresholdState = "high" | "moderate" | "low";

export function getSavingsThresholdState(
  monthlySavings: number
): SavingsThresholdState {
  if (monthlySavings > 1000) return "high";
  if (monthlySavings < 50) return "low";
  return "moderate";
}
