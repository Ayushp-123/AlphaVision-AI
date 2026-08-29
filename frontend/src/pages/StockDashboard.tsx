import { useEffect, useState, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";

import StockChart from "../components/stocks/StockChart";
import StockHeader from "../components/stocks/StockHeader";
import TechnicalAnalysis from "../components/stocks/TechnicalAnalysis";

import {
  getStockAnalysis,
  getStockHistory,
  searchStocks,
} from "../services/stockService";

import {
  calculateTechnicalScore,
} from "../utils/technicalExplanations";

import type { StockHistoryResponse, StockDirectoryItem } from "../types/stock";
import type { StockAnalysisResponse } from "../types/analysis";

const POPULAR_STOCKS = [
  { symbol: "RELIANCE.NS", label: "Reliance" },
  { symbol: "TCS.NS", label: "TCS" },
  { symbol: "INFY.NS", label: "Infosys" },
  { symbol: "HDFCBANK.NS", label: "HDFC Bank" },
  { symbol: "ICICIBANK.NS", label: "ICICI Bank" },
  { symbol: "SBIN.NS", label: "SBI" },
  { symbol: "BHARTIARTL.NS", label: "Airtel" },
  { symbol: "ITC.NS", label: "ITC" },
  { symbol: "TATAMOTORS.NS", label: "Tata Motors" },
  { symbol: "BAJFINANCE.NS", label: "Bajaj Finance" },
];

const TIMEFRAMES = [
  { label: "1W", period: "5d" },
  { label: "1M", period: "1mo" },
  { label: "3M", period: "3mo" },
  { label: "6M", period: "6mo" },
  { label: "1Y", period: "1y" },
];

function normalizeSymbol(value: string): string {
  const trimmed = value.trim().toUpperCase();
  if (!trimmed) {
    return "";
  }
  if (trimmed.endsWith(".NS") || trimmed.endsWith(".BO") || trimmed.startsWith("^")) {
    return trimmed;
  }
  return `${trimmed}.NS`;
}

function StockDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSymbol = normalizeSymbol(
    searchParams.get("symbol") || "RELIANCE.NS",
  );

  const [inputSymbol, setInputSymbol] = useState(initialSymbol);
  const [activeSymbol, setActiveSymbol] = useState(initialSymbol);
  const [selectedPeriod, setSelectedPeriod] = useState("1mo");

  const [stockData, setStockData] = useState<StockHistoryResponse | null>(null);
  const [analysis, setAnalysis] = useState<StockAnalysisResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Search autocomplete state
  const [searchResults, setSearchResults] = useState<StockDirectoryItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  // Watchlist state
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("alphavision_watchlist");
      return saved ? JSON.parse(saved) : ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"];
    } catch {
      return ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"];
    }
  });

  const isSavedToWatchlist = watchlist.includes(activeSymbol);

  function handleToggleWatchlist() {
    setWatchlist((prev) => {
      const updated = prev.includes(activeSymbol)
        ? prev.filter((s) => s !== activeSymbol)
        : [...prev, activeSymbol];
      try {
        localStorage.setItem(
          "alphavision_watchlist",
          JSON.stringify(updated),
        );
      } catch (err) {
        console.error("Failed to save watchlist to localStorage:", err);
      }
      return updated;
    });
  }

  const fetchStockData = useCallback(
    async (stockSymbol: string, period: string) => {
      const normalized = normalizeSymbol(stockSymbol);
      if (!normalized) {
        setError("Please enter a valid NSE stock ticker symbol.");
        return;
      }

      setLoading(true);
      setError("");

      try {
        const [history, technicalAnalysis] = await Promise.all([
          getStockHistory(normalized, period, "1d"),
          getStockAnalysis(normalized, "1y", "1d"),
        ]);

        setActiveSymbol(normalized);
        setInputSymbol(normalized);
        setStockData(history);
        setAnalysis(technicalAnalysis);
      } catch (err: unknown) {
        console.error("Market data fetch error:", err);
        setStockData(null);
        setAnalysis(null);
        setError(
          `Unable to load market data for ${normalized}. Please verify the ticker symbol (e.g. RELIANCE, TCS, INFY) and ensure the backend is running.`,
        );
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Synchronize when URL search param changes
  useEffect(() => {
    const urlSymbol = searchParams.get("symbol");
    const targetSymbol = normalizeSymbol(urlSymbol || "RELIANCE.NS");

    let isSubscribed = true;

    async function load() {
      if (!isSubscribed) return;
      await fetchStockData(targetSymbol, selectedPeriod);
    }

    void load();

    return () => {
      isSubscribed = false;
    };
  }, [searchParams, selectedPeriod, fetchStockData]);

  // Autocomplete debounce
  useEffect(() => {
    const trimmed = inputSymbol.trim();
    const timer = setTimeout(async () => {
      if (!trimmed || trimmed === activeSymbol) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await searchStocks(trimmed, 6);
        setSearchResults(res.results || []);
      } catch (err) {
        console.error("Search failed:", err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [inputSymbol, activeSymbol]);

  function handleSearchSubmit() {
    const normalized = normalizeSymbol(inputSymbol);
    if (!normalized) {
      setError("Please enter a stock symbol.");
      return;
    }
    setShowDropdown(false);
    setSearchParams({ symbol: normalized });
  }

  function handleSelectStockItem(ticker: string) {
    const normalized = normalizeSymbol(ticker);
    setInputSymbol(normalized);
    setShowDropdown(false);
    setSearchParams({ symbol: normalized });
  }

  function handleTimeframeChange(period: string) {
    setSelectedPeriod(period);
  }

  function jumpToAIInsights() {
    navigate(`/app/ai?ticker=${encodeURIComponent(activeSymbol)}`);
  }

  const latestAnalysis = analysis?.latest;
  const scoreResult = latestAnalysis
    ? calculateTechnicalScore(latestAnalysis)
    : null;

  return (
    <main className="app-page">
      {/* 1. Integrated Search with Autocomplete & Popular Quick Chips */}
      <section className="stock-search-card">
        <div className="stock-search-wrapper">
          <div className="stock-search-input-group">
            <div className="stock-search-field">
              <span className="stock-search-icon">⌕</span>
              <input
                type="text"
                value={inputSymbol}
                onChange={(e) => {
                  setInputSymbol(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSearchSubmit();
                  }
                }}
                placeholder="Search Indian stock ticker or company (e.g. RELIANCE, TCS, INFY, HDFCBANK)..."
                disabled={loading}
              />
            </div>

            <button
              type="button"
              className="stock-search-btn"
              onClick={handleSearchSubmit}
              disabled={loading || !inputSymbol.trim()}
            >
              {loading ? "Analyzing..." : "Analyze Stock"}
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <div className="dashboard-autocomplete-dropdown">
              {searchResults.map((item) => (
                <button
                  key={item.symbol}
                  type="button"
                  className="autocomplete-item"
                  onClick={() => handleSelectStockItem(item.symbol)}
                >
                  <div className="autocomplete-info">
                    <strong>{item.name}</strong>
                    <span className="autocomplete-sym">{item.symbol}</span>
                  </div>
                  <span className="autocomplete-sector">{item.sector}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="stock-quick-chips">
          <span className="stock-quick-label">Popular:</span>
          {POPULAR_STOCKS.map((stock) => (
            <button
              key={stock.symbol}
              type="button"
              className={`stock-chip ${activeSymbol === stock.symbol ? "active" : ""}`}
              onClick={() => handleSelectStockItem(stock.symbol)}
              disabled={loading}
            >
              {stock.label}
            </button>
          ))}
        </div>
      </section>

      {/* 2. Error State */}
      {error && (
        <section className="error-card" style={{ marginBottom: "24px" }}>
          <strong>Market Data Unavailable</strong>
          <p>{error}</p>
          <div style={{ marginTop: "12px", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="stock-chip"
              onClick={() => fetchStockData(activeSymbol, selectedPeriod)}
            >
              Retry
            </button>
            <button
              type="button"
              className="stock-chip active"
              onClick={() => handleSelectStockItem("RELIANCE.NS")}
            >
              Load Reliance Industries
            </button>
          </div>
        </section>
      )}

      {/* 3. Loading State */}
      {loading && (
        <section className="loading-card" style={{ marginBottom: "24px" }}>
          <div className="loader" />
          <div>
            <strong>Analyzing {activeSymbol}</strong>
            <p>Fetching historical market data and calculating technical indicators...</p>
          </div>
        </section>
      )}

      {/* 4. Loaded Stock Dashboard Content */}
      {stockData && !loading && (
        <>
          {/* Header & Metrics */}
          <StockHeader
            symbol={stockData.symbol}
            data={stockData.data}
            isSaved={isSavedToWatchlist}
            onToggleWatchlist={handleToggleWatchlist}
          />

          {/* Timeframe Selector & Chart */}
          <div className="dashboard-timeframe" style={{ marginTop: "24px" }}>
            <div>
              <span className="section-label">PRICE PERFORMANCE</span>
              <h2>Historical Price Action</h2>
            </div>

            <div className="timeframe-buttons">
              {TIMEFRAMES.map((timeframe) => (
                <button
                  key={timeframe.period}
                  className={
                    selectedPeriod === timeframe.period
                      ? "timeframe active"
                      : "timeframe"
                  }
                  onClick={() => handleTimeframeChange(timeframe.period)}
                  disabled={loading}
                >
                  {timeframe.label}
                </button>
              ))}
            </div>
          </div>

          <section className="main-chart-card">
            <div className="chart-card-header">
              <div>
                <span className="chart-period">
                  {selectedPeriod.toUpperCase()} TIMEFRAME
                </span>
                <span className="chart-live">● LIVE MARKET DATA</span>
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <button
                  type="button"
                  className="jump-ai-btn"
                  onClick={jumpToAIInsights}
                  title="Generate multi-factor AI research report for this stock"
                >
                  ✦ Deep Dive with AI Insights →
                </button>
                <span className="chart-currency">INR (₹)</span>
              </div>
            </div>

            <StockChart data={stockData.data} />
          </section>

          {/* Technical Signal Score & Insight */}
          {scoreResult && latestAnalysis && (
            <>
              <section className="ai-insight-card" style={{ marginTop: "28px" }}>
                <div className="ai-insight-icon">✦</div>

                <div className="ai-insight-content">
                  <div className="ai-insight-label">
                    EVIDENCE-BASED TECHNICAL SYNTHESIS
                  </div>
                  <h3>{scoreResult.headline}</h3>
                  <p>{scoreResult.summary}</p>

                  <div className="score-breakdown-row">
                    <div className="score-chip-item">
                      <span>RSI Signal:</span>
                      <strong>{scoreResult.components.rsiScore}/35</strong>
                    </div>
                    <div className="score-chip-item">
                      <span>MACD Signal:</span>
                      <strong>{scoreResult.components.macdScore}/35</strong>
                    </div>
                    <div className="score-chip-item">
                      <span>Trend Alignment:</span>
                      <strong>{scoreResult.components.trendScore}/30</strong>
                    </div>
                  </div>
                </div>

                <div className="technical-score">
                  <span>TECHNICAL SIGNAL SCORE</span>
                  <strong>
                    {scoreResult.score}
                    <small>/100</small>
                  </strong>

                  <div className="score-track">
                    <div
                      className="score-fill"
                      style={{ width: `${scoreResult.score}%` }}
                    />
                  </div>
                  <span style={{ fontSize: "10px", color: "#64748b", marginTop: "4px" }}>
                    {scoreResult.label}
                  </span>
                </div>
              </section>

              {/* Indicator Breakdown (Show -> Explain -> Why it matters) */}
              <TechnicalAnalysis analysis={latestAnalysis} />

              {/* Educational Disclaimer */}
              <section className="technical-disclaimer-card">
                <strong>Educational & Research Information: </strong>
                Technical indicators reflect historical mathematical transformations of price and volume data.
                AlphaVision AI provides analytical context and explanations to assist personal research and does
                not provide financial advisory services or guaranteed investment predictions.
              </section>
            </>
          )}
        </>
      )}
    </main>
  );
}

export default StockDashboard;