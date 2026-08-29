import type { StockAnalysis } from "../types/analysis";

export interface IndicatorExplanation {
  name: string;
  valueDisplay: string;
  statusLabel: string;
  statusType: "positive" | "negative" | "warning" | "neutral";
  explanation: string;
  whyItMatters: string;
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
 * Calculate deterministic composite Technical Signal Score (0-100)
 *
 * Components:
 * - RSI (0-35 points): Evaluates momentum alignment
 * - MACD (0-35 points): Evaluates trend acceleration vs signal
 * - Trend Alignment (0-30 points): Evaluates price position relative to 20-day and 50-day moving averages
 */
export function calculateTechnicalScore(analysis: StockAnalysis): TechnicalScoreResult {
  const { close, sma_20, sma_50, rsi_14, macd, macd_signal } = analysis;

  // 1. RSI Component (0 to 35 pts)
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

  // 2. MACD Component (0 to 35 pts)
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

  // 3. Trend Alignment Component (0 to 30 pts)
  let trendScore = 0;
  if (close >= sma_20) trendScore += 15;
  if (sma_20 >= sma_50) trendScore += 15;

  const rawScore = Math.round(rsiScore + macdScore + trendScore);
  const score = Math.max(0, Math.min(100, rawScore));

  let label: string;
  let headline: string;
  let summary: string;

  if (score >= 70) {
    label = "Constructive Momentum";
    headline = "Positive Momentum & Trend Alignment";
    summary = "Price is trading above key moving averages with supportive RSI and positive MACD momentum. Short-term signals reflect buyer strength.";
  } else if (score >= 50) {
    label = "Moderate Strength";
    headline = "Mild Upward Bias";
    summary = "Selected momentum indicators are positive, though trend confirmation across longer moving averages remains developing.";
  } else {
    label = "Cautious / Bearish Momentum";
    headline = "Downward Pressure Observed";
    summary = "Price is trading below key moving averages with subdued RSI and negative MACD trajectory. Near-term indicators suggest caution.";
  }

  return {
    score,
    label,
    headline,
    summary,
    components: {
      rsiScore: Math.round(rsiScore),
      macdScore: Math.round(macdScore),
      trendScore,
    },
  };
}

/**
 * Generate human-readable explanations for all core technical indicators.
 * Follows the SHOW → EXPLAIN → WHY IT MATTERS principle.
 */
export function getIndicatorExplanations(analysis: StockAnalysis): IndicatorExplanation[] {
  const { close, sma_20, sma_50, ema_20, rsi_14, macd, macd_signal, macd_histogram, volatility_20 } = analysis;

  const explanations: IndicatorExplanation[] = [];

  // --- 1. RSI 14 ---
  let rsiStatusLabel: string;
  let rsiStatusType: IndicatorExplanation["statusType"];
  let rsiExplanation: string;
  let rsiWhy: string;

  if (rsi_14 >= 70) {
    rsiStatusLabel = "Overbought (High Momentum)";
    rsiStatusType = "warning";
    rsiExplanation = `RSI is at ${rsi_14.toFixed(1)}, indicating strong upward price velocity that has reached traditionally overbought territory.`;
    rsiWhy = "While high RSI confirms strong buying power, prolonged overbought conditions can indicate increased likelihood of near-term consolidation or pullback.";
  } else if (rsi_14 <= 30) {
    rsiStatusLabel = "Oversold (Weak Momentum)";
    rsiStatusType = "positive";
    rsiExplanation = `RSI is at ${rsi_14.toFixed(1)}, reflecting intense recent selling pressure in deeply oversold territory.`;
    rsiWhy = "Oversold levels show seller exhaustion where price may seek support or stabilize, though strong downtrends can remain oversold.";
  } else if (rsi_14 > 50) {
    rsiStatusLabel = "Positive Momentum";
    rsiStatusType = "positive";
    rsiExplanation = `RSI is at ${rsi_14.toFixed(1)}, holding above the 50 centerline to indicate that buying volume currently outpaces selling pressure.`;
    rsiWhy = "Holding above 50 generally provides support for upward price continuation when accompanied by moving-average trend alignment.";
  } else {
    rsiStatusLabel = "Subdued Momentum";
    rsiStatusType = "negative";
    rsiExplanation = `RSI is at ${rsi_14.toFixed(1)}, below the 50 centerline, indicating that selling pressure has recently weighed on price action.`;
    rsiWhy = "Sub-50 readings indicate cautious market sentiment and suggest waiting for positive momentum confirmation before expecting sustained advances.";
  }

  explanations.push({
    name: "RSI 14",
    valueDisplay: rsi_14.toFixed(2),
    statusLabel: rsiStatusLabel,
    statusType: rsiStatusType,
    explanation: rsiExplanation,
    whyItMatters: rsiWhy,
  });

  // --- 2. MACD ---
  const isMacdBullish = macd > macd_signal;
  const isMacdPositive = macd > 0;
  let macdStatusLabel: string;
  let macdStatusType: IndicatorExplanation["statusType"];
  let macdExplanation: string;
  const macdWhy = "MACD tracks the relationship between a 12-day and 26-day exponential moving average to capture shifts in trend momentum.";

  if (isMacdBullish && isMacdPositive) {
    macdStatusLabel = "Bullish Momentum";
    macdStatusType = "positive";
    macdExplanation = `MACD (${macd.toFixed(2)}) is above its Signal line (${macd_signal.toFixed(2)}) in positive territory, confirming upward momentum.`;
  } else if (isMacdBullish && !isMacdPositive) {
    macdStatusLabel = "Improving Momentum";
    macdStatusType = "positive";
    macdExplanation = `MACD (${macd.toFixed(2)}) crossed above its Signal line (${macd_signal.toFixed(2)}), signalling an early momentum recovery from lower levels.`;
  } else if (!isMacdBullish && isMacdPositive) {
    macdStatusLabel = "Momentum Slowing";
    macdStatusType = "warning";
    macdExplanation = `MACD (${macd.toFixed(2)}) has dipped below its Signal line (${macd_signal.toFixed(2)}), suggesting short-term momentum is cooling.`;
  } else {
    macdStatusLabel = "Bearish Momentum";
    macdStatusType = "negative";
    macdExplanation = `MACD (${macd.toFixed(2)}) is below its Signal line (${macd_signal.toFixed(2)}) in negative territory, showing persistent downward momentum.`;
  }

  explanations.push({
    name: "MACD (12, 26, 9)",
    valueDisplay: `${macd.toFixed(2)} / Sig: ${macd_signal.toFixed(2)} (Hist: ${macd_histogram.toFixed(2)})`,
    statusLabel: macdStatusLabel,
    statusType: macdStatusType,
    explanation: macdExplanation,
    whyItMatters: macdWhy,
  });

  // --- 3. 20-Day & 50-Day Moving Averages ---
  const priceAboveSma20 = close >= sma_20;
  const sma20AboveSma50 = sma_20 >= sma_50;
  let maStatusLabel: string;
  let maStatusType: IndicatorExplanation["statusType"];
  let maExplanation: string;
  const maWhy = "Moving averages smooth daily price volatility. The 20-day SMA represents short-term support/resistance, while the 50-day SMA tracks intermediate trend health.";

  if (priceAboveSma20 && sma20AboveSma50) {
    maStatusLabel = "Healthy Uptrend Alignment";
    maStatusType = "positive";
    maExplanation = `Current price (₹${close.toFixed(2)}) is trading above SMA 20 (₹${sma_20.toFixed(2)}), and SMA 20 is above SMA 50 (₹${sma_50.toFixed(2)}).`;
  } else if (priceAboveSma20 && !sma20AboveSma50) {
    maStatusLabel = "Short-Term Recovery";
    maStatusType = "positive";
    maExplanation = `Price (₹${close.toFixed(2)}) has reclaimed its 20-day SMA (₹${sma_20.toFixed(2)}), though the 50-day SMA (₹${sma_50.toFixed(2)}) remains overhead.`;
  } else if (!priceAboveSma20 && sma20AboveSma50) {
    maStatusLabel = "Pullback in Uptrend";
    maStatusType = "warning";
    maExplanation = `Price (₹${close.toFixed(2)}) has pulled back below SMA 20 (₹${sma_20.toFixed(2)}), but remains supported near or above SMA 50 (₹${sma_50.toFixed(2)}).`;
  } else {
    maStatusLabel = "Downtrend / Below Averages";
    maStatusType = "negative";
    maExplanation = `Price (₹${close.toFixed(2)}) is trading below both its 20-day SMA (₹${sma_20.toFixed(2)}) and 50-day SMA (₹${sma_50.toFixed(2)}).`;
  }

  explanations.push({
    name: "Moving Averages (SMA 20 & 50)",
    valueDisplay: `SMA 20: ₹${sma_20.toFixed(2)} | SMA 50: ₹${sma_50.toFixed(2)}`,
    statusLabel: maStatusLabel,
    statusType: maStatusType,
    explanation: maExplanation,
    whyItMatters: maWhy,
  });

  // --- 4. 20-Day Exponential Moving Average (EMA 20) ---
  const priceAboveEma20 = close >= ema_20;
  explanations.push({
    name: "EMA 20 (Fast Trend)",
    valueDisplay: `₹${ema_20.toFixed(2)}`,
    statusLabel: priceAboveEma20 ? "Above Fast Average" : "Below Fast Average",
    statusType: priceAboveEma20 ? "positive" : "negative",
    explanation: priceAboveEma20
      ? `Price (₹${close.toFixed(2)}) is currently holding above its 20-day exponential average (₹${ema_20.toFixed(2)}).`
      : `Price (₹${close.toFixed(2)}) is trading below its 20-day exponential average (₹${ema_20.toFixed(2)}).`,
    whyItMatters:
      "The EMA puts greater mathematical weight on the most recent trading days, making it more responsive to fresh momentum changes than simple moving averages.",
  });

  // --- 5. Volatility (20-Day Annualized) ---
  const volPct = volatility_20 * 100;
  let volStatusLabel: string;
  let volStatusType: IndicatorExplanation["statusType"];
  let volExplanation: string;
  const volWhy = "Annualized volatility measures the dispersion of daily returns. Lower volatility suggests price stability, while higher volatility indicates wider price fluctuations.";

  if (volatility_20 >= 0.35) {
    volStatusLabel = "High Volatility";
    volStatusType = "warning";
    volExplanation = `Annualized volatility is elevated at ${volPct.toFixed(1)}%, indicating large intraday swings and higher price variance.`;
  } else if (volatility_20 >= 0.20) {
    volStatusLabel = "Moderate Volatility";
    volStatusType = "neutral";
    volExplanation = `Annualized volatility is measured at ${volPct.toFixed(1)}%, standard for active Indian large-cap equities.`;
  } else {
    volStatusLabel = "Low Volatility";
    volStatusType = "positive";
    volExplanation = `Annualized volatility is low at ${volPct.toFixed(1)}%, indicating orderly, tight price action.`;
  }

  explanations.push({
    name: "20-Day Annualized Volatility",
    valueDisplay: `${volPct.toFixed(2)}%`,
    statusLabel: volStatusLabel,
    statusType: volStatusType,
    explanation: volExplanation,
    whyItMatters: volWhy,
  });

  return explanations;
}
