import type { StockHistoryResponse } from "../types/stock";
import type { StockAnalysisResponse } from "../types/analysis";

const API_BASE_URL = "http://localhost:8000";

export async function getStockHistory(
  symbol: string,
  period = "1mo",
  interval = "1d",
): Promise<StockHistoryResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/stocks/${encodeURIComponent(
      symbol,
    )}/history?period=${period}&interval=${interval}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch data for ${symbol}`,
    );
  }

  return response.json();
}

export async function getStockAnalysis(
  symbol: string,
  period = "1y",
  interval = "1d",
): Promise<StockAnalysisResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/v1/stocks/${encodeURIComponent(
      symbol,
    )}/analysis?period=${period}&interval=${interval}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to analyze ${symbol}`,
    );
  }

  return response.json();
}