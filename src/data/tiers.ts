export type TaskType =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";

export type QualityRequirement =
  | "must_stay_frontier"
  | "good_enough"
  | "cheapest_that_works";

export type TierLevel = 1 | 2 | 3; // 3 = frontier, 2 = strong mid, 1 = fast/cheap

export interface TierPlacement {
  modelId: string;
  tier: TierLevel;
  sourceUrl: string;
  judgmentNote: string;
}

export const TASK_TYPE_LABELS: Record<TaskType, string> = {
  chat: "Conversational Chat",
  classification_extraction: "Classification & Extraction",
  summarisation: "Summarisation",
  code_generation: "Code Generation",
  rag_qa: "RAG & Q&A",
  agentic: "Agentic / Tool Use",
};

export const QUALITY_REQUIREMENT_LABELS: Record<QualityRequirement, string> = {
  must_stay_frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest_that_works: "Cheapest that works",
};

export const REQUIRED_TIER_BY_QUALITY: Record<QualityRequirement, TierLevel> = {
  must_stay_frontier: 3,
  good_enough: 2,
  cheapest_that_works: 1,
};

export const MODEL_TIERS: Record<string, TierLevel> = {
  "gpt-4o": 3,
  "claude-opus-4": 3,
  "claude-sonnet-4": 3,
  "gemini-2.5-pro": 3,
  "mistral-large": 3,
  "deepseek-reasoner": 3,
  "llama-3.3-70b-versatile": 2,
  "gpt-4.1-mini": 2,
  "gemini-2.5-flash": 2,
  "mistral-medium": 2,
  "deepseek-chat": 2,
  "claude-haiku-3.5": 2,
  "gpt-4o-mini": 1,
  "gemini-2.0-flash-lite": 1,
  "mistral-small": 1,
  "deepseek-chat-lite": 1,
  "llama-4-scout-17b": 1,
  "llama-3.1-8b-instant": 1,
};

export const TIER_PLACEMENTS: Record<TaskType, TierPlacement[]> = {
  chat: [
    { modelId: "gpt-4o", tier: 3, sourceUrl: "TODO", judgmentNote: "General frontier chat baseline." },
    { modelId: "gpt-4.1-mini", tier: 2, sourceUrl: "TODO", judgmentNote: "Strong mid-tier chat quality." },
    { modelId: "gpt-4o-mini", tier: 1, sourceUrl: "TODO", judgmentNote: "Low-cost chat for simple turns." },
  ],
  classification_extraction: [
    { modelId: "gpt-4.1-mini", tier: 2, sourceUrl: "TODO", judgmentNote: "Reliable structured extraction." },
    { modelId: "gemini-2.5-flash", tier: 2, sourceUrl: "TODO", judgmentNote: "Fast, low-cost extraction." },
    { modelId: "gemini-2.0-flash-lite", tier: 1, sourceUrl: "TODO", judgmentNote: "Cheapest viable classifier." },
  ],
  summarisation: [
    { modelId: "claude-sonnet-4", tier: 3, sourceUrl: "TODO", judgmentNote: "High-nuance long-context summary." },
    { modelId: "gemini-2.5-flash", tier: 2, sourceUrl: "TODO", judgmentNote: "Balanced cost/quality summary." },
    { modelId: "gpt-4o-mini", tier: 1, sourceUrl: "TODO", judgmentNote: "Budget summarisation." },
  ],
  code_generation: [
    { modelId: "claude-sonnet-4", tier: 3, sourceUrl: "TODO", judgmentNote: "Strongest coding & refactor." },
    { modelId: "deepseek-chat", tier: 2, sourceUrl: "TODO", judgmentNote: "High value mid-tier coding." },
    { modelId: "gpt-4o-mini", tier: 1, sourceUrl: "TODO", judgmentNote: "Simple snippet generation." },
  ],
  rag_qa: [
    { modelId: "gemini-2.5-pro", tier: 3, sourceUrl: "TODO", judgmentNote: "Strong grounded synthesis." },
    { modelId: "gpt-4.1-mini", tier: 2, sourceUrl: "TODO", judgmentNote: "Accurate RAG Q&A." },
    { modelId: "llama-3.1-8b-instant", tier: 1, sourceUrl: "TODO", judgmentNote: "Ultra-fast simple RAG." },
  ],
  agentic: [
    { modelId: "claude-opus-4", tier: 3, sourceUrl: "TODO", judgmentNote: "Complex multi-step tool use." },
    { modelId: "claude-sonnet-4", tier: 3, sourceUrl: "TODO", judgmentNote: "Frontier agentic reliability." },
    { modelId: "gemini-2.5-flash", tier: 2, sourceUrl: "TODO", judgmentNote: "Lightweight tool workflows." },
  ],
};

export function getModelTier(modelId: string): TierLevel {
  return MODEL_TIERS[modelId] ?? 1;
}
