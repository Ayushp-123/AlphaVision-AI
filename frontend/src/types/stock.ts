export interface StockDataPoint {
  Date: string;
  Open: number;
  High: number;
  Low: number;
  Close: number;
  Volume: number;
}

export interface StockHistoryResponse {
  symbol: string;
  period: string;
  interval: string;
  count: number;
  data: StockDataPoint[];
}