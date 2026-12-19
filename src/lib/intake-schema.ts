import { z } from "zod";
import {
  providerIdSchema,
  qualityRequirementSchema,
  taskTypeSchema,
} from "@/lib/workload-schema";

export const INTAKE_ALLOWED_FIELDS = [
  "provider",
  "modelId",
  "requestsPerMonth",
  "avgInputTokens",
  "avgOutputTokens",
  "taskType",
  "qualityRequirement",
  "repeatedPrefixShare",
  "batchableShare",
] as const;

export const IntakeLineSchema = z.object({
  provider: providerIdSchema,
  modelId: z.string().min(1),
  requestsPerMonth: z.number().int().min(1).max(1_000_000_000),
  avgInputTokens: z.number().int().min(1).max(2_000_000),
  avgOutputTokens: z.number().int().min(1).max(200_000),
  taskType: taskTypeSchema,
  qualityRequirement: qualityRequirementSchema,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  inferred: z.array(z.enum(INTAKE_ALLOWED_FIELDS)),
});

export const IntakeResultSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
});

export type IntakeLine = z.infer<typeof IntakeLineSchema>;
export type IntakeResult = z.infer<typeof IntakeResultSchema>;
