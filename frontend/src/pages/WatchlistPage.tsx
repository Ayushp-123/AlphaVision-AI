import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  getBatchStockQuotes,
  searchStocks,
} from "../services/stockService";
import type { StockBatchQuoteItem, StockDirectoryItem } from "../types/stock";

type WatchlistStock = {
  symbol: string;
  name: string;
};

const KNOWN_STOCK_NAMES: Record<string, string> = {
  "RELIANCE.NS": "Reliance Industries Ltd.",
  "TCS.NS": "Tata Consultancy Services Ltd.",
  "INFY.NS": "Infosys Ltd.",
  "HDFCBANK.NS": "HDFC Bank Ltd.",
  "ICICIBANK.NS": "ICICI Bank Ltd.",
  "SBIN.NS": "State Bank of India",
  "BHARTIARTL.NS": "Bharti Airtel Ltd.",
  "ITC.NS": "ITC Ltd.",
  "TATAMOTORS.NS": "Tata Motors Ltd.",
  "MARUTI.NS": "Maruti Suzuki India Ltd.",
  "SUNPHARMA.NS": "Sun Pharmaceutical",
  "BAJFINANCE.NS": "Bajaj Finance Ltd.",
};

const DEFAULT_SYMBOLS = ["RELIANCE.NS", "TCS.NS", "INFY.NS", "HDFCBANK.NS"];

function formatNumber(value: number | null | undefined) {
  if (value === null || value === undefined) return "—";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function WatchlistPage() {
  const navigate = useNavigate();

  const [stocks, setStocks] = useState<WatchlistStock[]>(() => {
    try {
      const saved = localStorage.getItem("alphavision_watchlist");
      const list: string[] = saved ? JSON.parse(saved) : DEFAULT_SYMBOLS;
      return list.map((sym) => ({
        symbol: sym,
        name: KNOWN_STOCK_NAMES[sym] || sym.replace(".NS", ""),
      }));
    } catch {
      return DEFAULT_SYMBOLS.map((sym) => ({
        symbol: sym,
        name: KNOWN_STOCK_NAMES[sym] || sym.replace(".NS", ""),
      }));
    }
  });

  const [quotes, setQuotes] = useState<Record<string, StockBatchQuoteItem>>({});
  const [loadingQuotes, setLoadingQuotes] = useState(false);

  // Search autocomplete state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StockDirectoryItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState("");

  // Sync to localStorage
  useEffect(() => {
    try {
      const symbols = stocks.map((s) => s.symbol);
      localStorage.setItem("alphavision_watchlist", JSON.stringify(symbols));
    } catch (err) {
      console.error("Failed to sync watchlist to localStorage:", err);
    }
  }, [stocks]);

  // Fetch batch quotes for all watchlist items on mount or when stocks change
  useEffect(() => {
    let isSubscribed = true;
    if (stocks.length === 0) return;

    async function fetchQuotes() {
      try {
        const symbols = stocks.map((s) => s.symbol);
        const res = await getBatchStockQuotes(symbols);
        if (!isSubscribed) return;
        const quoteMap: Record<string, StockBatchQuoteItem> = {};
        res.quotes.forEach((q) => {
          quoteMap[q.symbol] = q;
        });
        setQuotes(quoteMap);
      } catch (err) {
        if (!isSubscribed) return;
        console.error("Failed to fetch watchlist quotes:", err);
      } finally {
        if (isSubscribed) {
          setLoadingQuotes(false);
        }
      }
    }

    void fetchQuotes();

    return () => {
      isSubscribed = false;
    };
  }, [stocks]);

  async function handleRefreshQuotes() {
    if (stocks.length === 0) return;
    setLoadingQuotes(true);
    try {
      const symbols = stocks.map((s) => s.symbol);
      const res = await getBatchStockQuotes(symbols);
      const quoteMap: Record<string, StockBatchQuoteItem> = {};
      res.quotes.forEach((q) => {
        quoteMap[q.symbol] = q;
      });
      setQuotes(quoteMap);
    } catch (err) {
      console.error("Failed to refresh quotes:", err);
    } finally {
      setLoadingQuotes(false);
    }
  }

  // Search autocomplete debounce
  useEffect(() => {
    const trimmed = searchQuery.trim();
    const timer = setTimeout(async () => {
      if (!trimmed) {
        setSearchResults([]);
        return;
      }
      try {
        const res = await searchStocks(trimmed, 6);
        setSearchResults(res.results || []);
      } catch (err) {
        console.error("Watchlist search failed:", err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  function handleAddStock(symbolToAdd: string, nameToAdd?: string) {
    setError("");
    const sym = symbolToAdd.trim().toUpperCase();
    if (!sym) return;

    const normalizedSymbol = sym.endsWith(".NS") || sym.endsWith(".BO") ? sym : `${sym}.NS`;
    const alreadyExists = stocks.some((s) => s.symbol === normalizedSymbol);

    if (alreadyExists) {
      setError("This stock is already in your watchlist.");
      return;
    }

    const stockName = nameToAdd || KNOWN_STOCK_NAMES[normalizedSymbol] || normalizedSymbol.replace(".NS", "");

    setStocks((prev) => [
      ...prev,
      {
        symbol: normalizedSymbol,
        name: stockName,
      },
    ]);

    setSearchQuery("");
    setShowDropdown(false);
  }

  function removeStock(symbol: string) {
    setStocks((current) => current.filter((stock) => stock.symbol !== symbol));
  }

  function openStock(symbol: string) {
    navigate(`/app?symbol=${encodeURIComponent(symbol)}`);
  }

  function openAIForStock(symbol: string) {
    navigate(`/app/ai?ticker=${encodeURIComponent(symbol)}`);
  }

  return (
    <main className="app-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <span className="section-label">PERSONAL WORKSPACE</span>
          <h1>Watchlist & Portfolio Monitor</h1>
          <p>
            Track your saved Indian equities with live price quotes, percentage moves, and technical momentum health scorecards.
          </p>
        </div>

        <div className="watchlist-count-badge">
          <span>★</span>
          {stocks.length} Saved Equities
        </div>
      </div>

      {/* Add Stock Section with Smart Search Autocomplete */}
      <section className="watchlist-add-card">
        <div>
          <span className="section-label">EXPAND YOUR WATCHLIST</span>
          <h2>Search and Add NSE Stocks</h2>
          <p>Search by ticker (e.g. RELIANCE, TCS, BAJFINANCE) or company name.</p>
        </div>

        <div className="watchlist-search-wrapper">
          <div className="watchlist-add-row">
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowDropdown(true);
              }}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search Indian stock (e.g. RELIANCE, TCS, INFY, HDFC)..."
            />

            <button
              type="button"
              className="analyze-button"
              onClick={() => handleAddStock(searchQuery)}
              disabled={!searchQuery.trim()}
            >
              Add Stock
            </button>
          </div>

          {/* Autocomplete Dropdown */}
          {showDropdown && searchResults.length > 0 && (
            <div className="watchlist-autocomplete-dropdown">
              {searchResults.map((item) => (
                <button
                  key={item.symbol}
                  type="button"
                  className="autocomplete-item"
                  onClick={() => handleAddStock(item.symbol, item.name)}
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

        {error && <p className="watchlist-error">{error}</p>}
      </section>

      {/* Saved Watchlist Stocks with Live Quotes & Scorecards */}
      <section className="watchlist-panel">
        <div className="panel-heading-row">
          <div>
            <span className="section-label">ACTIVE MONITOR</span>
            <h2>Your Saved Equities</h2>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            {loadingQuotes && <span className="market-loading" style={{ fontSize: "12px" }}>Syncing live prices...</span>}
            <button
              type="button"
              className="stock-chip"
              onClick={() => void handleRefreshQuotes()}
              disabled={loadingQuotes}
              style={{ fontSize: "12px", padding: "4px 10px" }}
            >
              ↻ Refresh Quotes
            </button>
          </div>
        </div>

        <div className="watchlist-list">
          {stocks.length === 0 ? (
            <div className="watchlist-empty">
              <div className="market-empty-icon">☆</div>
              <h3>Your watchlist is empty</h3>
              <p>Search and add NSE stocks above to start monitoring.</p>
            </div>
          ) : (
            stocks.map((stock) => {
              const q = quotes[stock.symbol];
              const price = q?.price;
              const change = q?.change;
              const changePct = q?.changePercent;
              const positive = (changePct ?? 0) >= 0;
              const score = q?.technicalScore;

              return (
                <article key={stock.symbol} className="watchlist-quote-row">
                  {/* Stock Symbol & Name */}
                  <div
                    className="watchlist-stock-info"
                    onClick={() => openStock(stock.symbol)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") openStock(stock.symbol);
                    }}
                  >
                    <div className="watchlist-symbol">
                      {stock.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{stock.name}</strong>
                      <span className="watchlist-sub-ticker">{stock.symbol}</span>
                    </div>
                  </div>

                  {/* Live Price & Change */}
                  <div className="watchlist-quote-price">
                    {price !== null && price !== undefined ? (
                      <>
                        <strong>₹{formatNumber(price)}</strong>
                        <span className={positive ? "positive-text" : "negative-text"}>
                          {positive ? "+" : ""}₹{formatNumber(change)} ({positive ? "+" : ""}{changePct?.toFixed(2)}%)
                        </span>
                      </>
                    ) : (
                      <span className="quote-loading">—</span>
                    )}
                  </div>

                  {/* Technical Signal Score Badge */}
                  <div className="watchlist-score-box">
                    {score !== null && score !== undefined ? (
                      <div className="watchlist-score-chip" title="Composite Technical Momentum Score">
                        <span>TECHNICAL SCORE</span>
                        <strong className={score >= 70 ? "positive-text" : score >= 50 ? "neutral-text" : "negative-text"}>
                          {score}/100
                        </strong>
                      </div>
                    ) : (
                      <span className="quote-sub-meta">Score pending</span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="watchlist-actions-group">
                    <button
                      type="button"
                      className="watchlist-ai-btn"
                      onClick={() => openAIForStock(stock.symbol)}
                      title="AI Market Intelligence Deep Dive"
                    >
                      ✦ AI Insights
                    </button>

                    <button
                      type="button"
                      className="watchlist-analyze-btn"
                      onClick={() => openStock(stock.symbol)}
                      title="Open Technical Chart"
                    >
                      Chart →
                    </button>

                    <button
                      type="button"
                      className="remove-watchlist"
                      onClick={() => removeStock(stock.symbol)}
                      aria-label={`Remove ${stock.symbol}`}
                    >
                      ✕
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* Intelligence Note */}
      <section className="watchlist-info">
        <div className="watchlist-info-icon">✦</div>
        <div>
          <strong>AI-Powered Monitoring Active</strong>
          <p>
            Click <strong>✦ AI Insights</strong> on any watchlist stock to immediately generate evidence-based thesis, momentum breakdown, and scenario analysis.
          </p>
        </div>
      </section>
    </main>
  );
}

export default WatchlistPage;