import type { ModelConfig } from "./types.js";

export const BENCHMARK_NAME = "software-sales-bench";

export const OPENROUTER_BASE_URL =
  process.env.OPENROUTER_BASE_URL || "https://openrouter.ai/api/v1";

export const API_KEY =
  process.env.OPENROUTER_API_KEY || process.env.OPENCODE_API_KEY || "";

export const JUDGE_MODEL = process.env.JUDGE_MODEL || "openai/gpt-5.4-mini";

export const RUNS_PER_MODEL = Number(process.env.RUNS_PER_MODEL || "1");

export const OUTPUT_DIR = process.env.OUTPUT_DIR || "results";

export const MODELS: ModelConfig[] = [
  {
    name: "GPT-5.5 Low",
    model: "openai/gpt-5.5",
    provider: "OpenAI",
    reasoning: { effort: "low" }
  },
  {
    name: "GPT-5.5 Medium",
    model: "openai/gpt-5.5",
    provider: "OpenAI",
    reasoning: { effort: "medium" }
  },
  {
    name: "GPT-5.5 High",
    model: "openai/gpt-5.5",
    provider: "OpenAI",
    reasoning: { effort: "high" }
  },
  {
    name: "GPT-5.5 Extra High",
    model: "openai/gpt-5.5",
    provider: "OpenAI",
    reasoning: { effort: "xhigh" }
  },
  { name: "Claude Opus 4.8", model: "anthropic/claude-opus-4.8", provider: "Anthropic" },
  { name: "Claude Opus 4.7", model: "anthropic/claude-opus-4.7", provider: "Anthropic" },
  { name: "Claude Sonnet 4.6", model: "anthropic/claude-sonnet-4.6", provider: "Anthropic" },
  { name: "Claude Haiku 4.5", model: "anthropic/claude-haiku-4.5", provider: "Anthropic" },
  { name: "Gemini 3.1 Pro", model: "google/gemini-3.1-pro-preview", provider: "Google" },
  { name: "Gemini 3.5 Flash", model: "google/gemini-3.5-flash", provider: "Google" },
  { name: "Grok 4.3", model: "x-ai/grok-4.3", provider: "xAI" },
  { name: "Grok 4.20", model: "x-ai/grok-4.20", provider: "xAI" },
  { name: "Kimi K2.6", model: "moonshotai/kimi-k2.6", provider: "Moonshot" },
  { name: "GLM 5.1", model: "z-ai/glm-5.1", provider: "Z.ai" },
  { name: "DeepSeek V4 Pro", model: "deepseek/deepseek-v4-pro", provider: "DeepSeek" }
];
