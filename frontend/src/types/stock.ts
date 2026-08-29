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

export interface SectorIndexItem {
  name: string;
  symbol: string;
  sector: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  status: string;
  topStocks: string[];
}

export interface SectorOverviewResponse {
  count: number;
  sectors: SectorIndexItem[];
}

export interface StockDirectoryItem {
  symbol: string;
  name: string;
  sector: string;
  exchange?: string;
  isPopular?: boolean;
}

export interface StockDirectorySearchResponse {
  count: number;
  results: StockDirectoryItem[];
}

export interface StockBatchQuoteItem {
  symbol: string;
  name: string;
  price: number | null;
  previousClose: number | null;
  change: number | null;
  changePercent: number | null;
  volume: number | null;
  technicalScore: number | null;
  status: string;
}

export interface StockBatchQuotesResponse {
  count: number;
  quotes: StockBatchQuoteItem[];
}