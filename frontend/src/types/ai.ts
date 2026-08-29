export interface KeyDriverItem {
  title: string;
  description: string;
  impact: "bullish" | "bearish" | "warning" | "neutral";
}

export interface ScenarioOutcome {
  title: string;
  triggerCondition: string;
  targetArea: string;
  probability: "High" | "Medium" | "Moderate" | "Low";
}

export interface AIResearchReport {
  query: string;
  symbol?: string | null;
  companyName?: string | null;
  category: "stock_deep_dive" | "indicator_explainer" | "sector_analysis" | "general_market";
  sentiment: "Bullish" | "Cautiously Optimistic" | "Neutral" | "Bearish";
  confidenceScore: number;
  executiveThesis: string;
  detailedAnalysis: string;
  keyDrivers: KeyDriverItem[];
  bullScenario: ScenarioOutcome;
  bearScenario: ScenarioOutcome;
  riskFactors: string[];
  technicalSummary?: {
    close: number;
    previous_close: number;
    change: number;
    change_percent: number;
    sma_20: number;
    sma_50: number;
    ema_20: number;
    rsi_14: number;
    macd: number;
    macd_signal: number;
    macd_histogram: number;
    volatility_20: number;
    cumulative_return: number;
    high_52w: number;
    low_52w: number;
  } | null;
  suggestedFollowUps: string[];
}

export interface SuggestedPromptItem {
  id: string;
  category: string;
  label: string;
  prompt: string;
  ticker?: string | null;
}

export interface SuggestedPromptsResponse {
  prompts: SuggestedPromptItem[];
}
