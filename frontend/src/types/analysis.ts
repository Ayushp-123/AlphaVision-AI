export interface StockAnalysis {
  close: number;
  sma_20: number;
  sma_50: number;
  ema_20: number;
  rsi_14: number;
  macd: number;
  macd_signal: number;
  macd_histogram: number;
  volatility_20: number;
  cumulative_return: number;
}

export interface StockAnalysisResponse {
  symbol: string;
  period: string;
  interval: string;
  latest: StockAnalysis;
}