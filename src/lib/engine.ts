import { MODELS, ModelPricing, ProviderId, getModelById } from "@/data/models";
import {
  QualityRequirement,
  REQUIRED_TIER_BY_QUALITY,
  TaskType,
  TierLevel,
  getModelTier,
} from "@/data/tiers";

/**
 * LEVER ORDER & NO-DOUBLE-COUNTING DESIGN
 *
 * Each lever operates strictly on the remaining monthly cost left by the previous lever:
 *   0. Baseline: requests * (avgInputTokens * inputPerM + avgOutputTokens * outputPerM) / 1e6
 *   1. Model Change (best of Downgrade OR 60/40 Routing split — alternatives, never additive)
 *   2. Prompt Caching: applies recommended model's cacheReadPerM to repeatedPrefixShare
 *   3. Batch Pricing: applies batchDiscount to batchableShare of the remaining cost
 *   4. Meterline Committed Capacity: flat 20% discount on the remaining cost
 *
 * Because each step computes `saving = costBefore - costAfter` on the remaining balance,
 * `sum(steps.saving) + finalCost === baselineCost` holds exactly.
 */

export const ROUTING_EASY_SHARE = 0.6;
export const METERLINE_COMMITTED_DISCOUNT = 0.2;

export interface WorkloadLineInput {
  id: string;
  provider: ProviderId;
  modelId: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number; // 0..1
  batchableShare: number; // 0..1
}

export type LeverName =
  | "downgrade"
  | "routing"
  | "caching"
  | "batch"
  | "committed";

export interface LeverStep {
  lever: LeverName;
  costBefore: number;
  costAfter: number;
  saving: number;
  reason: string;
}

export interface ModelOption {
  modelId: string;
  displayName: string;
  providerName: string;
  monthlyCost: number;
  tier: TierLevel;
  tradeOff: string;
}

export interface LineOptimizationResult {
  lineId: string;
  currentModel: ModelPricing;
  recommendedModel: ModelPricing;
  baselineCost: number;
  finalCost: number;
  totalSaving: number;
  steps: LeverStep[];
  top3Options: ModelOption[];
  summaryReason: string;
}

export interface OptimizationReport {
  lines: LineOptimizationResult[];
  totalBaselineMonthly: number;
  totalOptimizedMonthly: number;
  totalMonthlySavings: number;
  totalAnnualSavings: number;
  savingsByLever: Record<LeverName, number>;
}

export function computeMonthlyTokenCost(
  model: ModelPricing,
  requestsPerMonth: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inputCost = (requestsPerMonth * avgInputTokens * model.inputPerM) / 1_000_000;
  const outputCost = (requestsPerMonth * avgOutputTokens * model.outputPerM) / 1_000_000;
  return inputCost + outputCost;
}

function getEligibleModels(qualityRequirement: QualityRequirement): ModelPricing[] {
  const minTier = REQUIRED_TIER_BY_QUALITY[qualityRequirement];
  return MODELS.filter((m) => getModelTier(m.modelId) >= minTier);
}

function getTradeOffNote(model: ModelPricing, baselineModel: ModelPricing): string {
  if (model.modelId === baselineModel.modelId) {
    return "Current model; no migration required.";
  }
  const tier = getModelTier(model.modelId);
  const baseTier = getModelTier(baselineModel.modelId);
  if (tier < baseTier) {
    return "Lower cost tier; validate edge-case accuracy.";
  }
  return "Same or higher tier at lower token rate.";
}

export function optimizeWorkloadLine(
  line: WorkloadLineInput
): LineOptimizationResult {
  const currentModel = getModelById(line.modelId) ?? MODELS[0];
  const baselineCost = computeMonthlyTokenCost(
    currentModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const eligible = getEligibleModels(line.qualityRequirement);
  const rankedEligible = [...eligible]
    .map((m) => ({
      model: m,
      cost: computeMonthlyTokenCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ),
    }))
    .sort((a, b) => a.cost - b.cost);

  const cheapestEligible = rankedEligible[0]?.model ?? currentModel;
  const downgradeCost = rankedEligible[0]?.cost ?? baselineCost;

  // Routing alternative: 60% easy requests routed to cheapest Tier 1 model, 40% stay on currentModel
  const smallModels = [...MODELS]
    .filter((m) => m.size === "small")
    .sort(
      (a, b) =>
        computeMonthlyTokenCost(a, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens) -
        computeMonthlyTokenCost(b, line.requestsPerMonth, line.avgInputTokens, line.avgOutputTokens)
    );
  const routingSmallModel = smallModels[0] ?? currentModel;
  const smallModelFullCost = computeMonthlyTokenCost(
    routingSmallModel,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );
  const routingCost =
    ROUTING_EASY_SHARE * smallModelFullCost +
    (1 - ROUTING_EASY_SHARE) * baselineCost;

  const steps: LeverStep[] = [];
  let runningCost = baselineCost;
  let activeModel = currentModel;

  // Lever 1: Best of Downgrade OR Routing (not additive)
  const downgradeSaving = Math.max(0, baselineCost - downgradeCost);
  const routingSaving = Math.max(0, baselineCost - routingCost);

  if (downgradeSaving >= routingSaving && downgradeSaving > 0.0001) {
    activeModel = cheapestEligible;
    steps.push({
      lever: "downgrade",
      costBefore: runningCost,
      costAfter: downgradeCost,
      saving: downgradeSaving,
      reason: `Switch from ${currentModel.displayName} to ${cheapestEligible.displayName} while meeting your quality requirement.`,
    });
    runningCost = downgradeCost;
  } else if (routingSaving > 0.0001) {
    steps.push({
      lever: "routing",
      costBefore: runningCost,
      costAfter: routingCost,
      saving: routingSaving,
      reason: `Route ${Math.round(ROUTING_EASY_SHARE * 100)}% of simpler requests to ${routingSmallModel.displayName} and keep 40% on ${currentModel.displayName}.`,
    });
    runningCost = routingCost;
  }

  // Lever 2: Prompt Caching using the recommended (active) model's cacheReadPerM
  if (
    line.repeatedPrefixShare > 0 &&
    activeModel.cacheReadPerM !== null &&
    activeModel.cacheReadPerM < activeModel.inputPerM
  ) {
    const activeInputCost =
      (line.requestsPerMonth * line.avgInputTokens * activeModel.inputPerM) /
      1_000_000;
    const scaleFactor =
      computeMonthlyTokenCost(
        activeModel,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      ) > 0
        ? runningCost /
          computeMonthlyTokenCost(
            activeModel,
            line.requestsPerMonth,
            line.avgInputTokens,
            line.avgOutputTokens
          )
        : 1;
    const effectiveInputCost = activeInputCost * scaleFactor;
    const cacheSaving =
      effectiveInputCost *
      line.repeatedPrefixShare *
      (1 - activeModel.cacheReadPerM / activeModel.inputPerM);
    const costAfter = Math.max(0, runningCost - cacheSaving);
    if (cacheSaving > 0.0001) {
      steps.push({
        lever: "caching",
        costBefore: runningCost,
        costAfter,
        saving: runningCost - costAfter,
        reason: `Apply prompt caching to ${Math.round(line.repeatedPrefixShare * 100)}% repeated input prefix using ${activeModel.displayName} cache rates.`,
      });
      runningCost = costAfter;
    }
  }

  // Lever 3: Batch Pricing on batchableShare of remaining cost
  if (line.batchableShare > 0 && activeModel.batchDiscount !== null) {
    const batchSaving = runningCost * line.batchableShare * activeModel.batchDiscount;
    const costAfter = Math.max(0, runningCost - batchSaving);
    if (batchSaving > 0.0001) {
      steps.push({
        lever: "batch",
        costBefore: runningCost,
        costAfter,
        saving: runningCost - costAfter,
        reason: `Run ${Math.round(line.batchableShare * 100)}% of non-urgent requests via batch API (${Math.round(activeModel.batchDiscount * 100)}% off).`,
      });
      runningCost = costAfter;
    }
  }

  // Lever 4: Meterline Committed Capacity (flat 20% off remaining cost)
  if (runningCost > 0.0001) {
    const committedSaving = runningCost * METERLINE_COMMITTED_DISCOUNT;
    const costAfter = Math.max(0, runningCost - committedSaving);
    steps.push({
      lever: "committed",
      costBefore: runningCost,
      costAfter,
      saving: runningCost - costAfter,
      reason: `Meterline committed-use capacity applies a flat ${Math.round(METERLINE_COMMITTED_DISCOUNT * 100)}% discount on remaining spend.`,
    });
    runningCost = costAfter;
  }

  const top3Options: ModelOption[] = rankedEligible.slice(0, 3).map((item) => ({
    modelId: item.model.modelId,
    displayName: item.model.displayName,
    providerName: item.model.providerName,
    monthlyCost: item.cost,
    tier: getModelTier(item.model.modelId),
    tradeOff: getTradeOffNote(item.model, currentModel),
  }));

  const totalSaving = Math.max(0, baselineCost - runningCost);
  const summaryReason =
    steps[0]?.reason ?? "Your current setup is already near the lowest cost for this tier.";

  return {
    lineId: line.id,
    currentModel,
    recommendedModel: activeModel,
    baselineCost,
    finalCost: runningCost,
    totalSaving,
    steps,
    top3Options,
    summaryReason,
  };
}

export function optimizeWorkload(
  lines: WorkloadLineInput[]
): OptimizationReport {
  const results = lines.map(optimizeWorkloadLine);

  const totalBaselineMonthly = results.reduce((sum, r) => sum + r.baselineCost, 0);
  const totalOptimizedMonthly = results.reduce((sum, r) => sum + r.finalCost, 0);
  const totalMonthlySavings = Math.max(0, totalBaselineMonthly - totalOptimizedMonthly);
  const totalAnnualSavings = totalMonthlySavings * 12;

  const savingsByLever: Record<LeverName, number> = {
    downgrade: 0,
    routing: 0,
    caching: 0,
    batch: 0,
    committed: 0,
  };

  for (const res of results) {
    for (const step of res.steps) {
      savingsByLever[step.lever] += step.saving;
    }
  }

  return {
    lines: results,
    totalBaselineMonthly,
    totalOptimizedMonthly,
    totalMonthlySavings,
    totalAnnualSavings,
    savingsByLever,
  };
}
