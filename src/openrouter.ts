import { API_KEY, OPENROUTER_BASE_URL } from "./config.js";
import type { Usage } from "./types.js";

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export async function chatCompletion(input: {
  model: string;
  messages: ChatMessage[];
  maxTokens?: number;
  responseFormatJson?: boolean;
  reasoning?: {
    effort: "low" | "medium" | "high" | "xhigh";
  };
}): Promise<{ text: string; usage?: Usage }> {
  if (!API_KEY) {
    throw new Error("Missing OPENROUTER_API_KEY or OPENCODE_API_KEY");
  }

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
      "HTTP-Referer": "https://github.com/software-sales-bench/software-sales-bench",
      "X-Title": "software-sales-bench"
    },
    body: JSON.stringify({
      model: input.model,
      messages: input.messages,
      max_tokens: input.maxTokens ?? 2000,
      reasoning: input.reasoning,
      response_format: input.responseFormatJson
        ? { type: "json_object" }
        : undefined,
      usage: { include: true }
    })
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`${response.status} ${response.statusText}: ${body}`);
  }

  const data = (await response.json()) as any;
  const content = data.choices?.[0]?.message?.content;
  const text = Array.isArray(content)
    ? content.map((part) => part?.text || part?.content || "").join("")
    : content;
  if (typeof text !== "string" || text.trim().length === 0) {
    throw new Error(`No text returned for ${input.model}`);
  }

  const costDetails = data.usage?.cost_details;
  const promptCost = costDetails?.upstream_inference_prompt_cost;
  const completionCost = costDetails?.upstream_inference_completions_cost;
  const promptTokens = data.usage?.prompt_tokens;
  const completionTokens = data.usage?.completion_tokens;
  const usage: Usage | undefined = data.usage
    ? {
        promptTokens,
        completionTokens,
        totalTokens: data.usage.total_tokens,
        reasoningTokens: data.usage.completion_tokens_details?.reasoning_tokens,
        totalCost: data.usage.cost,
        promptCost,
        completionCost,
        promptCostPerToken:
          promptTokens && promptCost ? promptCost / promptTokens : undefined,
        completionCostPerToken:
          completionTokens && completionCost
            ? completionCost / completionTokens
            : undefined
      }
    : undefined;

  return { text, usage };
}
