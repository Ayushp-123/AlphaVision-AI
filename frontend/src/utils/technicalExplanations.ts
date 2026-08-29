import type { StockAnalysis } from "../types/analysis";

export interface IndicatorItem {
  name: string;
  valueDisplay: string;
  meaning: string;
  whyItMatters: string;
  sentiment: "positive" | "negative" | "warning" | "neutral";
}

export interface GroupedIndicators {
  momentum: IndicatorItem[];
  trend: IndicatorItem[];
  risk: IndicatorItem[];
}

export interface TechnicalScoreResult {
  score: number;
  label: string;
  headline: string;
  summary: string;
  components: {
    rsiScore: number;
    macdScore: number;
    trendScore: number;
  };
}

/**
 * Deterministic composite Technical Signal Score (0-100)
 */
export function calculateTechnicalScore(analysis: StockAnalysis): TechnicalScoreResult {
  const { close, sma_20, sma_50, rsi_14, macd, macd_signal } = analysis;

  // 1. RSI (0 to 35 pts)
  let rsiScore: number;
  if (rsi_14 >= 50) {
    if (rsi_14 <= 70) {
      rsiScore = 17.5 + ((rsi_14 - 50) / 20) * 17.5;
    } else if (rsi_14 <= 80) {
      rsiScore = 32;
    } else {
      rsiScore = 26;
    }
  } else {
    if (rsi_14 >= 30) {
      rsiScore = 5 + ((rsi_14 - 30) / 20) * 12.5;
    } else {
      rsiScore = 8;
    }
  }

  // 2. MACD (0 to 35 pts)
  let macdScore: number;
  const macdBullishCross = macd > macd_signal;
  const macdPositiveZone = macd > 0;

  if (macdBullishCross && macdPositiveZone) {
    macdScore = 35;
  } else if (macdBullishCross && !macdPositiveZone) {
    macdScore = 24;
  } else if (!macdBullishCross && macdPositiveZone) {
    macdScore = 16;
  } else {
    macdScore = 6;
  }

  // 3. Trend Alignment (0 to 30 pts)
  let trendScore = 0;
  if (close >= sma_20) trendScore += 15;
  if (sma_20 >= sma_50) trendScore += 15;

  const rawScore = Math.round(rsiScore + macdScore + trendScore);
  const score = Math.max(0, Math.min(100, rawScore));

  let label: string;
  let headline: string;
  let summary: string;

  if (score >= 70) {
    label = "Bullish Setup";
    headline = "Positive Momentum & Trend Alignment";
    summary = "Price is trading above key moving averages with supportive RSI and positive MACD.";
  } else if (score >= 50) {
    label = "Neutral / Developing";
    headline = "Moderate Strength";
    summary = "Selected momentum indicators are positive, though longer trend confirmation is developing.";
  } else {
    label = "Bearish Setup";
    headline = "Downward Pressure";
    summary = "Price is below key moving averages with subdued RSI and negative MACD trajectory.";
  }

  return {
    score,
    label,
    headline,
    summary,
    components: {
      rsiScore: Math.round(rsiScore),
      macdScore: Math.round(macdScore),
      trendScore: Math.round(trendScore),
    },
  };
}

/**
 * Grouped Technical Indicators Breakdown: VALUE -> MEANING -> WHY IT MATTERS
 */
export function getGroupedIndicators(analysis: StockAnalysis): GroupedIndicators {
  const { close, sma_20, sma_50, ema_20, rsi_14, macd, macd_signal, macd_histogram, volatility_20, cumulative_return } = analysis;

  // --- Momentum Group ---
  const momentum: IndicatorItem[] = [
    {
      name: "RSI 14",
      valueDisplay: rsi_14.toFixed(1),
      meaning: rsi_14 >= 70 ? "Overbought" : rsi_14 <= 30 ? "Oversold" : rsi_14 > 50 ? "Positive Momentum" : "Subdued Momentum",
      whyItMatters: rsi_14 > 50 ? "RSI is above 50, indicating buying volume outpaces selling pressure." : "RSI is below 50, indicating seller pressure in recent sessions.",
      sentiment: rsi_14 >= 70 ? "warning" : rsi_14 <= 30 ? "warning" : rsi_14 > 50 ? "positive" : "negative",
    },
    {
      name: "MACD (12, 26, 9)",
      valueDisplay: `${macd.toFixed(2)} (Signal: ${macd_signal.toFixed(2)})`,
      meaning: macd > macd_signal ? (macd > 0 ? "Bullish Crossover" : "Improving Trajectory") : "Bearish Alignment",
      whyItMatters: macd > macd_signal ? "MACD line is above signal line, confirming upward acceleration." : "MACD line is below signal line, showing momentum cooling.",
      sentiment: macd > macd_signal ? "positive" : "negative",
    },
    {
      name: "MACD Histogram",
      valueDisplay: macd_histogram.toFixed(2),
      meaning: macd_histogram >= 0 ? "Expanding Bullish Spread" : "Expanding Bearish Spread",
      whyItMatters: macd_histogram >= 0 ? "Momentum spread is positive and supportive." : "Momentum spread reflects near-term drag.",
      sentiment: macd_histogram >= 0 ? "positive" : "negative",
    },
  ];

  // --- Trend Group ---
  const trend: IndicatorItem[] = [
    {
      name: "20-Day SMA",
      valueDisplay: `₹${sma_20.toFixed(2)}`,
      meaning: close >= sma_20 ? "Trading Above SMA 20" : "Trading Below SMA 20",
      whyItMatters: close >= sma_20 ? "Short-term trend support is holding." : "Short-term trend resistance is overhead.",
      sentiment: close >= sma_20 ? "positive" : "negative",
    },
    {
      name: "50-Day SMA",
      valueDisplay: `₹${sma_50.toFixed(2)}`,
      meaning: close >= sma_50 ? "Trading Above SMA 50" : "Trading Below SMA 50",
      whyItMatters: close >= sma_50 ? "Intermediate baseline trend remains healthy." : "Intermediate baseline is under pressure.",
      sentiment: close >= sma_50 ? "positive" : "negative",
    },
    {
      name: "20-Day EMA",
      valueDisplay: `₹${ema_20.toFixed(2)}`,
      meaning: close >= ema_20 ? "Above Fast Trend Average" : "Below Fast Trend Average",
      whyItMatters: close >= ema_20 ? "Fast responsive exponential average confirms near-term buyer support." : "Fast exponential average shows near-term selling.",
      sentiment: close >= ema_20 ? "positive" : "negative",
    },
  ];

  // --- Risk & Return Group ---
  const volPct = volatility_20 * 100;
  const retPct = cumulative_return * 100;

  const risk: IndicatorItem[] = [
    {
      name: "20-Day Volatility",
      valueDisplay: `${volPct.toFixed(1)}%`,
      meaning: volPct <= 20 ? "Low Volatility (Orderly)" : volPct <= 35 ? "Normal Market Volatility" : "Elevated Volatility",
      whyItMatters: volPct <= 25 ? "Price action is orderly with steady intraday ranges." : "Wider price swings require attentive risk management.",
      sentiment: volPct <= 25 ? "positive" : volPct <= 35 ? "neutral" : "warning",
    },
    {
      name: "Cumulative Return",
      valueDisplay: `${retPct >= 0 ? "+" : ""}${retPct.toFixed(1)}%`,
      meaning: retPct >= 0 ? "Positive Net Performance" : "Negative Net Performance",
      whyItMatters: `Total return over the selected analysis timeframe.`,
      sentiment: retPct >= 0 ? "positive" : "negative",
    },
  ];

  return { momentum, trend, risk };
}

// Backward compatible export for any existing callers
export function getIndicatorExplanations(analysis: StockAnalysis) {
  const grouped = getGroupedIndicators(analysis);
  const flat = [...grouped.momentum, ...grouped.trend, ...grouped.risk];
  return flat.map((i) => ({
    name: i.name,
    valueDisplay: i.valueDisplay,
    statusLabel: i.meaning,
    statusType: i.sentiment,
    explanation: i.whyItMatters,
    whyItMatters: i.whyItMatters,
  }));
}
