import { BACKEND_URL } from "../config/env";
import type {
  AIResearchReport,
  SuggestedPromptsResponse,
} from "../types/ai";

export async function queryAIResearch(
  question: string,
  symbol?: string,
  timeframe = "1y",
): Promise<AIResearchReport> {
  const response = await fetch(`${BACKEND_URL}/api/v1/ai/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      symbol: symbol || undefined,
      timeframe,
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail ||
        `AI research query failed (status ${response.status})`,
    );
  }

  return response.json();
}

export async function getSuggestedPrompts(): Promise<SuggestedPromptsResponse> {
  const response = await fetch(`${BACKEND_URL}/api/v1/ai/suggested-prompts`);

  if (!response.ok) {
    throw new Error("Failed to fetch suggested prompts");
  }

  return response.json();
}

export async function getQuickStockAIAnalysis(
  symbol: string,
): Promise<AIResearchReport> {
  const response = await fetch(
    `${BACKEND_URL}/api/v1/ai/quick-analysis/${encodeURIComponent(symbol)}`,
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.detail ||
        `Quick AI analysis failed for ${symbol} (status ${response.status})`,
    );
  }

  return response.json();
}
