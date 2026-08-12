import type { StockAnalysis } from "../../types/analysis";

interface TechnicalAnalysisProps {
  analysis: StockAnalysis;
}

function TechnicalAnalysis({
  analysis,
}: TechnicalAnalysisProps) {

  const getRsiStatus = (rsi: number) => {
    if (rsi >= 70) {
      return {
        label: "Overbought",
        className: "warning",
      };
    }

    if (rsi <= 30) {
      return {
        label: "Oversold",
        className: "positive",
      };
    }

    return {
      label: "Neutral",
      className: "neutral",
    };
  };

  const getMacdStatus = (
    macd: number,
    signal: number,
  ) => {
    if (macd > signal) {
      return {
        label: "Bullish",
        className: "positive",
      };
    }

    if (macd < signal) {
      return {
        label: "Bearish",
        className: "negative",
      };
    }

    return {
      label: "Neutral",
      className: "neutral",
    };
  };

  const getVolatilityStatus = (
    volatility: number,
  ) => {
    if (volatility >= 0.4) {
      return {
        label: "High",
        className: "negative",
      };
    }

    if (volatility >= 0.2) {
      return {
        label: "Moderate",
        className: "warning",
      };
    }

    return {
      label: "Low",
      className: "positive",
    };
  };

  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const rsiStatus =
    getRsiStatus(analysis.rsi_14);

  const macdStatus =
    getMacdStatus(
      analysis.macd,
      analysis.macd_signal,
    );

  const volatilityStatus =
    getVolatilityStatus(
      analysis.volatility_20,
    );

  return (
    <section className="technical-card">

      <div className="technical-header">
        <div>
          <span className="section-label">
            TECHNICAL INDICATORS
          </span>

          <h3>
            Technical Analysis
          </h3>
        </div>

        <span className="ai-chip">
          AI READY
        </span>
      </div>

      <div className="indicator-list">

        <div className="indicator">

          <div>
            <span className="indicator-name">
              RSI 14
            </span>

            <small>
              Momentum
            </small>
          </div>

          <div className="indicator-value">
            <strong>
              {analysis.rsi_14.toFixed(2)}
            </strong>

            <span
              className={`indicator-status ${rsiStatus.className}`}
            >
              {rsiStatus.label}
            </span>
          </div>

        </div>

        <div className="indicator">

          <div>
            <span className="indicator-name">
              MACD
            </span>

            <small>
              Trend momentum
            </small>
          </div>

          <div className="indicator-value">
            <strong>
              {analysis.macd.toFixed(2)}
            </strong>

            <span
              className={`indicator-status ${macdStatus.className}`}
            >
              {macdStatus.label}
            </span>
          </div>

        </div>

        <div className="indicator">

          <div>
            <span className="indicator-name">
              Volatility
            </span>

            <small>
              20 day
            </small>
          </div>

          <div className="indicator-value">
            <strong>
              {(analysis.volatility_20 * 100).toFixed(2)}%
            </strong>

            <span
              className={`indicator-status ${volatilityStatus.className}`}
            >
              {volatilityStatus.label}
            </span>
          </div>

        </div>

      </div>

      <div className="moving-average">

        <div className="ma-title">
          Moving Averages
        </div>

        <div className="ma-grid">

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

      </div>

    </section>
  );
}

export default TechnicalAnalysis;