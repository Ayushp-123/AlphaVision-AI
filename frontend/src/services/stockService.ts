import { BACKEND_URL } from "../config/env";
import type {
  StockHistoryResponse,
  SectorOverviewResponse,
  StockDirectorySearchResponse,
  StockBatchQuotesResponse,
} from "../types/stock";
import type { StockAnalysisResponse } from "../types/analysis";

export interface MarketIndex {
  name: string;
  symbol: string;
  exchange: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  status: string;
  error?: string;
}

export interface MarketOverviewResponse {
  count: number;
  indices: MarketIndex[];
}

export interface MarketMover {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
}

export interface MarketMoversResponse {
  gainers: MarketMover[];
  losers: MarketMover[];
}

export async function getStockHistory(
  symbol: string,
  period = "1mo",
  interval = "1d",
): Promise<StockHistoryResponse> {
  const response = await fetch(
    `${BACKEND_URL}/api/v1/stocks/${encodeURIComponent(
      symbol,
    )}/history?period=${period}&interval=${interval}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch market data for ${symbol} (status ${response.status})`,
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
    `${BACKEND_URL}/api/v1/stocks/${encodeURIComponent(
      symbol,
    )}/analysis?period=${period}&interval=${interval}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to compute technical analysis for ${symbol} (status ${response.status})`,
    );
  }

  return response.json();
}

export async function getMarketOverview(): Promise<MarketOverviewResponse> {
  const response = await fetch(`${BACKEND_URL}/api/v1/stocks/market-overview`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch market overview (status ${response.status})`,
    );
  }

  return response.json();
}

export async function getMarketMovers(
  limit = 5,
): Promise<MarketMoversResponse> {
  const response = await fetch(
    `${BACKEND_URL}/api/v1/stocks/market-movers?limit=${limit}`,
  );

  if (!response.ok) {
    throw new Error(
      `Failed to fetch market movers (status ${response.status})`,
    );
  }

  return response.json();
}

export async function getSectorOverview(): Promise<SectorOverviewResponse> {
  const response = await fetch(`${BACKEND_URL}/api/v1/stocks/sectors`);

  if (!response.ok) {
    throw new Error(
      `Failed to fetch sector intelligence (status ${response.status})`,
    );
  }

  return response.json();
}

export async function searchStocks(
  query: string,
  limit = 10,
): Promise<StockDirectorySearchResponse> {
  const response = await fetch(
    `${BACKEND_URL}/api/v1/stocks/search?q=${encodeURIComponent(query)}&limit=${limit}`,
  );

  if (!response.ok) {
    throw new Error(
      `Stock search query failed (status ${response.status})`,
    );
  }

  return response.json();
}

export async function getBatchStockQuotes(
  symbols: string[],
): Promise<StockBatchQuotesResponse> {
  const response = await fetch(`${BACKEND_URL}/api/v1/stocks/batch-quotes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ symbols }),
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch batch stock quotes (status ${response.status})`,
    );
  }

  return response.json();
}