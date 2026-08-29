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
        const [historyResponse, analysisResponse] = await Promise.all([
          getStockHistory(normalized, period, "1d"),
          getStockAnalysis(normalized, "1y", "1d"),
        ]);

        setStockData(historyResponse);
        setAnalysis(analysisResponse);
        setActiveSymbol(normalized);
        setInputSymbol(normalized);
      } catch (err) {
        console.error("Stock analysis fetch error:", err);
        setError(
          `Unable to load market data for ${normalized}. Please verify the ticker symbol and ensure the backend is running.`,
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
      {/* 1. Search Bar & Popular Tickers */}
      <section className="stock-search-panel">
        <div className="stock-search-row">
          <div className="search-field-wrap">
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
              placeholder="Search Indian stock (e.g. RELIANCE, TCS, INFY, HDFCBANK)..."
              disabled={loading}
            />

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

          <button
            type="button"
            className="primary-button-sm"
            onClick={handleSearchSubmit}
            disabled={loading || !inputSymbol.trim()}
          >
            {loading ? "Loading..." : "Analyze Stock"}
          </button>
        </div>

        <div className="stock-quick-chips">
          <span className="chips-label">Popular:</span>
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
        <div className="error-card" style={{ marginBottom: "20px" }}>
          <strong>Market Data Unavailable</strong>
          <p>{error}</p>
          <div style={{ marginTop: "10px", display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="secondary-button-sm"
              onClick={() => fetchStockData(activeSymbol, selectedPeriod)}
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* 3. Loading State */}
      {loading && (
        <div className="loading-card" style={{ marginBottom: "20px" }}>
          <p>Fetching market data and calculating technical indicators for {activeSymbol}...</p>
        </div>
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

          {/* Historical Chart Card */}
          <section className="main-chart-card">
            <div className="chart-card-header">
              <div className="timeframe-buttons">
                {TIMEFRAMES.map((timeframe) => (
                  <button
                    key={timeframe.period}
                    className={`timeframe ${selectedPeriod === timeframe.period ? "active" : ""}`}
                    onClick={() => handleTimeframeChange(timeframe.period)}
                    disabled={loading}
                  >
                    {timeframe.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="ai-jump-action"
                onClick={jumpToAIInsights}
                title="Deep dive with AI"
              >
                ✦ Analyze with AI →
              </button>
            </div>

            <StockChart data={stockData.data} />
          </section>

          {/* Technical Signal Score & Insight */}
          {scoreResult && latestAnalysis && (
            <>
              <section className="technical-score-summary-card">
                <div className="score-main-col">
                  <div className="score-badge-row">
                    <span className="score-number">{scoreResult.score}/100</span>
                    <span className="score-status-text">{scoreResult.headline}</span>
                  </div>
                  <p className="score-desc-text">{scoreResult.summary}</p>
                </div>

                <div className="score-factors-col">
                  <div className="score-factor-cell">
                    <span>RSI Momentum</span>
                    <strong>{scoreResult.components.rsiScore}/35</strong>
                  </div>
                  <div className="score-factor-cell">
                    <span>MACD Trend</span>
                    <strong>{scoreResult.components.macdScore}/35</strong>
                  </div>
                  <div className="score-factor-cell">
                    <span>MA Alignment</span>
                    <strong>{scoreResult.components.trendScore}/30</strong>
                  </div>
                </div>
              </section>

              {/* Grouped Indicators (Momentum, Trend, Risk & Return) */}
              <TechnicalAnalysis analysis={latestAnalysis} />

              {/* Disclaimer */}
              <div className="simple-disclaimer">
                Technical indicators are mathematical transformations of historical prices and do not constitute financial advice.
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}

export default StockDashboard;