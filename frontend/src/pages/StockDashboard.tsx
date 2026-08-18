import {
  useEffect,
  useState,
} from "react";

import {
  useSearchParams,
} from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";

import StockChart from "../components/stocks/StockChart";
import StockHeader from "../components/stocks/StockHeader";
import TechnicalAnalysis from "../components/stocks/TechnicalAnalysis";

import {
  getStockAnalysis,
  getStockHistory,
} from "../services/stockService";

import type { StockHistoryResponse } from "../types/stock";
import type { StockAnalysisResponse } from "../types/analysis";

const TIMEFRAMES = [
  {
    label: "1W",
    period: "5d",
  },
  {
    label: "1M",
    period: "1mo",
  },
  {
    label: "3M",
    period: "3mo",
  },
  {
    label: "6M",
    period: "6mo",
  },
  {
    label: "1Y",
    period: "1y",
  },
];

function normalizeSymbol(
  value: string,
) {
  const trimmed =
    value.trim().toUpperCase();

  if (!trimmed) {
    return "";
  }

  if (trimmed.endsWith(".NS")) {
    return trimmed;
  }

  return `${trimmed}.NS`;
}

function StockDashboard() {
  const [
    searchParams,
  ] = useSearchParams();

  const [
    symbol,
    setSymbol,
  ] = useState(
    normalizeSymbol(
      searchParams.get("symbol") ||
        "RELIANCE.NS",
    ),
  );

  const [
    selectedPeriod,
    setSelectedPeriod,
  ] = useState("1mo");

  const [
    stockData,
    setStockData,
  ] = useState<StockHistoryResponse | null>(
    null,
  );

  const [
    analysis,
    setAnalysis,
  ] = useState<StockAnalysisResponse | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  async function fetchStockData(
    stockSymbol: string,
    period: string,
  ) {
    const normalizedSymbol =
      normalizeSymbol(stockSymbol);

    if (!normalizedSymbol) {
      setError(
        "Please enter a stock symbol.",
      );

      return;
    }

    setLoading(true);
    setError("");

    try {
      const [
        history,
        technicalAnalysis,
      ] = await Promise.all([
        getStockHistory(
          normalizedSymbol,
          period,
          "1d",
        ),

        getStockAnalysis(
          normalizedSymbol,
          "1y",
          "1d",
        ),
      ]);

      setSymbol(
        normalizedSymbol,
      );

      setStockData(history);

      setAnalysis(
        technicalAnalysis,
      );
    } catch (err) {
      console.error(
        "Market data error:",
        err,
      );

      setStockData(null);
      setAnalysis(null);

      setError(
        "Unable to fetch market analysis. Please check the stock symbol and backend.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const urlSymbol =
      searchParams.get("symbol");

    if (!urlSymbol) {
      return;
    }

    const normalizedSymbol =
      normalizeSymbol(urlSymbol);

    setSymbol(
      normalizedSymbol,
    );

    fetchStockData(
      normalizedSymbol,
      selectedPeriod,
    );

    // We intentionally only react to
    // the URL symbol here.
    // Timeframe changes are handled separately.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  async function handleSearch() {
    const normalizedSymbol =
      normalizeSymbol(symbol);

    if (!normalizedSymbol) {
      setError(
        "Please enter a stock symbol.",
      );

      return;
    }

    await fetchStockData(
      normalizedSymbol,
      selectedPeriod,
    );
  }

  async function handleTimeframeChange(
    period: string,
  ) {
    setSelectedPeriod(period);

    const normalizedSymbol =
      normalizeSymbol(symbol);

    if (!normalizedSymbol) {
      return;
    }

    await fetchStockData(
      normalizedSymbol,
      period,
    );
  }

  const latestAnalysis =
    analysis?.latest;

  const technicalScore =
    latestAnalysis
      ? Math.min(
          100,
          Math.max(
            0,
            50 +
              Number(
                latestAnalysis.rsi_14 -
                  50,
              ) *
                0.8 +
              Number(
                latestAnalysis.macd >
                  0
                  ? 15
                  : -15,
              ) +
              Number(
                latestAnalysis.sma_20 >
                  latestAnalysis.sma_50
                  ? 10
                  : -10,
              ),
          ),
        )
      : 0;

  const score =
    Math.round(
      technicalScore,
    );

  const aiHeadline =
    latestAnalysis &&
    latestAnalysis.rsi_14 > 50 &&
    latestAnalysis.macd > 0
      ? "Bullish momentum is building"
      : "Market momentum needs attention";

  const aiDescription =
    latestAnalysis &&
    latestAnalysis.rsi_14 > 50 &&
    latestAnalysis.macd > 0
      ? "Momentum indicators are currently positive, with RSI above the midpoint and MACD showing bullish strength."
      : "Current technical indicators suggest a more cautious setup. Monitor momentum and moving-average trends.";

  return (
    <div className="dashboard-layout">

      <Sidebar />

      <div className="dashboard-main">

        <header className="dashboard-topbar">

          <div className="mobile-brand">

            <div className="brand-mark">
              A
            </div>

            <strong>
              AlphaVision AI
            </strong>

          </div>

          <div className="topbar-search">

            <span>
              ⌕
            </span>

            <input
              value={symbol}
              onChange={(event) =>
                setSymbol(
                  event.target.value,
                )
              }
              onKeyDown={(event) => {
                if (
                  event.key ===
                  "Enter"
                ) {
                  handleSearch();
                }
              }}
              placeholder="Search NSE stock..."
            />

            <button
              type="button"
              onClick={handleSearch}
              disabled={loading}
            >
              {loading
                ? "..."
                : "Analyze"}
            </button>

          </div>

          <div className="topbar-actions">

            <button
              type="button"
              className="topbar-icon"
            >
              ♡
            </button>

            <button
              type="button"
              className="topbar-icon"
            >
              ♧
            </button>

            <div className="topbar-avatar">
              A
            </div>

          </div>

        </header>

        <main className="dashboard-content">

          {error && (
            <div className="error-card">

              <strong>
                Something went wrong
              </strong>

              <p>
                {error}
              </p>

            </div>
          )}

          {loading && (
            <div className="loading-card">

              <div className="loader" />

              <div>

                <strong>
                  Analyzing {symbol}
                </strong>

                <p>
                  Fetching market data and
                  calculating indicators...
                </p>

              </div>

            </div>
          )}

          {stockData &&
            !loading && (
              <>
                <StockHeader
                  symbol={
                    stockData.symbol
                  }
                  data={
                    stockData.data
                  }
                />

                <div className="dashboard-timeframe">

                  <div>

                    <span className="section-label">
                      PRICE PERFORMANCE
                    </span>

                    <h2>
                      Historical Price
                    </h2>

                  </div>

                  <div className="timeframe-buttons">

                    {TIMEFRAMES.map(
                      (timeframe) => (
                        <button
                          key={
                            timeframe.period
                          }
                          className={
                            selectedPeriod ===
                            timeframe.period
                              ? "timeframe active"
                              : "timeframe"
                          }
                          onClick={() =>
                            handleTimeframeChange(
                              timeframe.period,
                            )
                          }
                          disabled={
                            loading
                          }
                        >
                          {
                            timeframe.label
                          }
                        </button>
                      ),
                    )}

                  </div>

                </div>

                <section className="main-chart-card">

                  <div className="chart-card-header">

                    <div>

                      <span className="chart-period">
                        {selectedPeriod.toUpperCase()}
                      </span>

                      <span className="chart-live">
                        ● LIVE DATA
                      </span>

                    </div>

                    <span className="chart-currency">
                      INR
                    </span>

                  </div>

                  <StockChart
                    data={
                      stockData.data
                    }
                  />

                </section>

                {latestAnalysis && (
                  <>
                    <section className="ai-insight-card">

                      <div className="ai-insight-icon">
                        ✦
                      </div>

                      <div className="ai-insight-content">

                        <div className="ai-insight-label">
                          AI MARKET INSIGHT
                        </div>

                        <h3>
                          {aiHeadline}
                        </h3>

                        <p>
                          {aiDescription}
                        </p>

                      </div>

                      <div className="technical-score">

                        <span>
                          TECHNICAL SCORE
                        </span>

                        <strong>
                          {score}
                          <small>
                            /100
                          </small>
                        </strong>

                        <div className="score-track">

                          <div
                            className="score-fill"
                            style={{
                              width: `${score}%`,
                            }}
                          />

                        </div>

                      </div>

                    </section>

                    <section className="indicators-section">

                      <div className="section-heading-row">

                        <div>

                          <span className="section-label">
                            TECHNICAL INDICATORS
                          </span>

                          <h2>
                            Market Signals
                          </h2>

                        </div>

                        <span className="indicator-count">
                          6 indicators
                        </span>

                      </div>

                      <div className="indicator-grid">

                        <div className="indicator-card">

                          <span>
                            RSI 14
                          </span>

                          <strong>
                            {latestAnalysis.rsi_14.toFixed(
                              2,
                            )}
                          </strong>

                          <small
                            className={
                              latestAnalysis.rsi_14 >
                              50
                                ? "positive-text"
                                : "neutral-text"
                            }
                          >
                            {latestAnalysis.rsi_14 >
                            50
                              ? "Positive momentum"
                              : "Neutral momentum"}
                          </small>

                        </div>

                        <div className="indicator-card">

                          <span>
                            MACD
                          </span>

                          <strong>
                            {latestAnalysis.macd.toFixed(
                              2,
                            )}
                          </strong>

                          <small
                            className={
                              latestAnalysis.macd >
                              0
                                ? "positive-text"
                                : "negative-text"
                            }
                          >
                            {latestAnalysis.macd >
                            0
                              ? "Bullish"
                              : "Bearish"}
                          </small>

                        </div>

                        <div className="indicator-card">

                          <span>
                            SMA 20
                          </span>

                          <strong>
                            ₹
                            {latestAnalysis.sma_20.toFixed(
                              2,
                            )}
                          </strong>

                          <small>
                            20 day average
                          </small>

                        </div>

                        <div className="indicator-card">

                          <span>
                            SMA 50
                          </span>

                          <strong>
                            ₹
                            {latestAnalysis.sma_50.toFixed(
                              2,
                            )}
                          </strong>

                          <small>
                            50 day average
                          </small>

                        </div>

                        <div className="indicator-card">

                          <span>
                            EMA 20
                          </span>

                          <strong>
                            ₹
                            {latestAnalysis.ema_20.toFixed(
                              2,
                            )}
                          </strong>

                          <small>
                            Exponential average
                          </small>

                        </div>

                        <div className="indicator-card">

                          <span>
                            Volatility
                          </span>

                          <strong>
                            {latestAnalysis.volatility_20.toFixed(
                              2,
                            )}
                            %
                          </strong>

                          <small>
                            20 day volatility
                          </small>

                        </div>

                      </div>

                    </section>

                    <section className="legacy-analysis">

                      <TechnicalAnalysis
                        analysis={
                          latestAnalysis
                        }
                      />

                    </section>
                  </>
                )}

              </>
            )}

          {!stockData &&
            !loading &&
            !error && (
              <section className="dashboard-empty">

                <div className="empty-icon">
                  ✦
                </div>

                <h2>
                  Search an Indian stock
                </h2>

                <p>
                  Enter an NSE stock symbol
                  to start your analysis.
                </p>

              </section>
            )}

        </main>

      </div>

    </div>
  );
}

export default StockDashboard;