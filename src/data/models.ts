export type ModelSize = "flagship" | "mid" | "small";

export type ProviderId =
  | "openai"
  | "anthropic"
  | "google"
  | "mistral"
  | "deepseek"
  | "groq";

export interface ModelPricing {
  provider: ProviderId;
  providerName: string;
  modelId: string;
  displayName: string;
  size: ModelSize;
  /** USD per 1M input tokens (TODO: verify against official pricing page) */
  inputPerM: number;
  /** USD per 1M output tokens (TODO: verify against official pricing page) */
  outputPerM: number;
  /** USD per 1M cached input read tokens, or null if unsupported/unverified */
  cacheReadPerM: number | null;
  /** USD per 1M cached input write tokens, or null if unsupported/unverified */
  cacheWritePerM: number | null;
  /** Batch discount fraction (e.g. 0.5 = 50% off), or null if unsupported/unverified */
  batchDiscount: number | null;
  sourceUrl: string;
  checkedOn: string | null;
}

export const PROVIDERS: { id: ProviderId; name: string }[] = [
  { id: "openai", name: "OpenAI" },
  { id: "anthropic", name: "Anthropic" },
  { id: "google", name: "Google Gemini" },
  { id: "mistral", name: "Mistral" },
  { id: "deepseek", name: "DeepSeek" },
  { id: "groq", name: "Groq (Llama)" },
];

export const MODELS: ModelPricing[] = [
  // OpenAI
  {
    provider: "openai",
    providerName: "OpenAI",
    modelId: "gpt-4o",
    displayName: "GPT-4o",
    size: "flagship",
    inputPerM: 2.5,
    outputPerM: 10.0,
    cacheReadPerM: 1.25,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official OpenAI pricing URL",
    checkedOn: null,
  },
  {
    provider: "openai",
    providerName: "OpenAI",
    modelId: "gpt-4.1-mini",
    displayName: "GPT-4.1 mini",
    size: "mid",
    inputPerM: 0.4,
    outputPerM: 1.6,
    cacheReadPerM: 0.1,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official OpenAI pricing URL",
    checkedOn: null,
  },
  {
    provider: "openai",
    providerName: "OpenAI",
    modelId: "gpt-4o-mini",
    displayName: "GPT-4o mini",
    size: "small",
    inputPerM: 0.15,
    outputPerM: 0.6,
    cacheReadPerM: 0.075,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official OpenAI pricing URL",
    checkedOn: null,
  },
  // Anthropic
  {
    provider: "anthropic",
    providerName: "Anthropic",
    modelId: "claude-opus-4",
    displayName: "Claude Opus 4",
    size: "flagship",
    inputPerM: 15.0,
    outputPerM: 75.0,
    cacheReadPerM: 1.5,
    cacheWritePerM: 18.75,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Anthropic pricing URL",
    checkedOn: null,
  },
  {
    provider: "anthropic",
    providerName: "Anthropic",
    modelId: "claude-sonnet-4",
    displayName: "Claude Sonnet 4",
    size: "mid",
    inputPerM: 3.0,
    outputPerM: 15.0,
    cacheReadPerM: 0.3,
    cacheWritePerM: 3.75,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Anthropic pricing URL",
    checkedOn: null,
  },
  {
    provider: "anthropic",
    providerName: "Anthropic",
    modelId: "claude-haiku-3.5",
    displayName: "Claude 3.5 Haiku",
    size: "small",
    inputPerM: 0.8,
    outputPerM: 4.0,
    cacheReadPerM: 0.08,
    cacheWritePerM: 1.0,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Anthropic pricing URL",
    checkedOn: null,
  },
  // Google Gemini
  {
    provider: "google",
    providerName: "Google Gemini",
    modelId: "gemini-2.5-pro",
    displayName: "Gemini 2.5 Pro",
    size: "flagship",
    inputPerM: 1.25,
    outputPerM: 10.0,
    cacheReadPerM: 0.31,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Google Gemini pricing URL",
    checkedOn: null,
  },
  {
    provider: "google",
    providerName: "Google Gemini",
    modelId: "gemini-2.5-flash",
    displayName: "Gemini 2.5 Flash",
    size: "mid",
    inputPerM: 0.15,
    outputPerM: 0.6,
    cacheReadPerM: 0.0375,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Google Gemini pricing URL",
    checkedOn: null,
  },
  {
    provider: "google",
    providerName: "Google Gemini",
    modelId: "gemini-2.0-flash-lite",
    displayName: "Gemini 2.0 Flash-Lite",
    size: "small",
    inputPerM: 0.075,
    outputPerM: 0.3,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Google Gemini pricing URL",
    checkedOn: null,
  },
  // Mistral
  {
    provider: "mistral",
    providerName: "Mistral",
    modelId: "mistral-large",
    displayName: "Mistral Large",
    size: "flagship",
    inputPerM: 2.0,
    outputPerM: 6.0,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official Mistral pricing URL",
    checkedOn: null,
  },
  {
    provider: "mistral",
    providerName: "Mistral",
    modelId: "mistral-medium",
    displayName: "Mistral Medium",
    size: "mid",
    inputPerM: 0.4,
    outputPerM: 2.0,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official Mistral pricing URL",
    checkedOn: null,
  },
  {
    provider: "mistral",
    providerName: "Mistral",
    modelId: "mistral-small",
    displayName: "Mistral Small",
    size: "small",
    inputPerM: 0.1,
    outputPerM: 0.3,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official Mistral pricing URL",
    checkedOn: null,
  },
  // DeepSeek
  {
    provider: "deepseek",
    providerName: "DeepSeek",
    modelId: "deepseek-reasoner",
    displayName: "DeepSeek R1",
    size: "flagship",
    inputPerM: 0.55,
    outputPerM: 2.19,
    cacheReadPerM: 0.14,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official DeepSeek pricing URL",
    checkedOn: null,
  },
  {
    provider: "deepseek",
    providerName: "DeepSeek",
    modelId: "deepseek-chat",
    displayName: "DeepSeek V3",
    size: "mid",
    inputPerM: 0.27,
    outputPerM: 1.1,
    cacheReadPerM: 0.07,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official DeepSeek pricing URL",
    checkedOn: null,
  },
  {
    provider: "deepseek",
    providerName: "DeepSeek",
    modelId: "deepseek-chat-lite",
    displayName: "DeepSeek V3 (Off-peak)",
    size: "small",
    inputPerM: 0.135,
    outputPerM: 0.55,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official DeepSeek pricing URL",
    checkedOn: null,
  },
  // Groq (hosted open-weight)
  {
    provider: "groq",
    providerName: "Groq (Llama)",
    modelId: "llama-3.3-70b-versatile",
    displayName: "Llama 3.3 70B",
    size: "flagship",
    inputPerM: 0.59,
    outputPerM: 0.79,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Groq pricing URL",
    checkedOn: null,
  },
  {
    provider: "groq",
    providerName: "Groq (Llama)",
    modelId: "llama-4-scout-17b",
    displayName: "Llama 4 Scout 17B",
    size: "mid",
    inputPerM: 0.11,
    outputPerM: 0.34,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: null,
    sourceUrl: "TODO: verify official Groq pricing URL",
    checkedOn: null,
  },
  {
    provider: "groq",
    providerName: "Groq (Llama)",
    modelId: "llama-3.1-8b-instant",
    displayName: "Llama 3.1 8B Instant",
    size: "small",
    inputPerM: 0.05,
    outputPerM: 0.08,
    cacheReadPerM: null,
    cacheWritePerM: null,
    batchDiscount: 0.5,
    sourceUrl: "TODO: verify official Groq pricing URL",
    checkedOn: null,
  },
];

export function getModelById(modelId: string): ModelPricing | undefined {
  return MODELS.find((m) => m.modelId === modelId);
}

export function getModelsByProvider(provider: ProviderId): ModelPricing[] {
  return MODELS.filter((m) => m.provider === provider);
}
