import type { StockAnalysis } from "../../types/analysis";

interface TechnicalAnalysisProps {
  analysis: StockAnalysis;
}

function TechnicalAnalysis({
  analysis,
}: TechnicalAnalysisProps) {
  const getRsiStatus = (rsi: number) => {
    if (rsi >= 70) {
      return "Overbought";
    }

    if (rsi <= 30) {
      return "Oversold";
    }

    return "Neutral";
  };

  const getMacdStatus = (
    macd: number,
    signal: number,
  ) => {
    if (macd > signal) {
      return "Bullish";
    }

    if (macd < signal) {
      return "Bearish";
    }

    return "Neutral";
  };

  const getVolatilityStatus = (
    volatility: number,
  ) => {
    if (volatility >= 0.4) {
      return "High";
    }

    if (volatility >= 0.2) {
      return "Moderate";
    }

    return "Low";
  };

  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  return (
    <section>
      <h2>Technical Analysis</h2>

      <div>
        <div>
          <span>RSI 14</span>

          <strong>
            {analysis.rsi_14.toFixed(2)}
          </strong>

          <small>
            {getRsiStatus(analysis.rsi_14)}
          </small>
        </div>

        <div>
          <span>MACD</span>

          <strong>
            {analysis.macd.toFixed(2)}
          </strong>

          <small>
            {getMacdStatus(
              analysis.macd,
              analysis.macd_signal,
            )}
          </small>
        </div>

        <div>
          <span>Volatility</span>

          <strong>
            {(analysis.volatility_20 * 100).toFixed(2)}%
          </strong>

          <small>
            {getVolatilityStatus(
              analysis.volatility_20,
            )}
          </small>
        </div>
      </div>

      <div>
        <div>
          <span>SMA 20</span>

          <strong>
            {formatPrice(analysis.sma_20)}
          </strong>
        </div>

        <div>
          <span>SMA 50</span>

          <strong>
            {formatPrice(analysis.sma_50)}
          </strong>
        </div>

        <div>
          <span>EMA 20</span>

          <strong>
            {formatPrice(analysis.ema_20)}
          </strong>
        </div>
      </div>
    </section>
  );
}

export default TechnicalAnalysis;