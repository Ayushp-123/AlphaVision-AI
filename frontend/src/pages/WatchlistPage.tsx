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

const DEFAULT_STOCKS: WatchlistStock[] = [
  { symbol: "RELIANCE.NS", name: "Reliance Industries Ltd." },
  { symbol: "TCS.NS", name: "Tata Consultancy Services Ltd." },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank Ltd." },
  { symbol: "INFY.NS", name: "Infosys Ltd." },
];

function formatNumber(value: number | undefined | null) {
  if (value === undefined || value === null || Number.isNaN(value)) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function WatchlistPage() {
  const navigate = useNavigate();

  const [stocks, setStocks] = useState<WatchlistStock[]>(() => {
    const saved = localStorage.getItem("alphavision_watchlist");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item) =>
            typeof item === "string"
              ? { symbol: item, name: item.replace(".NS", "") }
              : item,
          );
        }
      } catch {
        // use default fallback
      }
    }
    return DEFAULT_STOCKS;
  });

  const [quotes, setQuotes] = useState<Record<string, StockBatchQuoteItem>>({});
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StockDirectoryItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState("");

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("alphavision_watchlist", JSON.stringify(stocks));
    } catch (err) {
      console.error("Failed to save watchlist to localStorage:", err);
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

    const stockName = nameToAdd || normalizedSymbol.replace(".NS", "");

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
    navigate(`/app/stocks?symbol=${encodeURIComponent(symbol)}`);
  }

  function openAIForStock(symbol: string) {
    navigate(`/app/ai?ticker=${encodeURIComponent(symbol)}`);
  }

  return (
    <main className="app-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Watchlist</h1>
          <p>
            Track your saved Indian equities with live quotes and technical momentum signals.
          </p>
        </div>

        <div className="header-actions-row">
          <button
            type="button"
            className="secondary-button-sm"
            onClick={() => void handleRefreshQuotes()}
            disabled={loadingQuotes}
          >
            {loadingQuotes ? "Syncing..." : "↻ Refresh"}
          </button>
        </div>
      </div>

      {/* Add Stock Search Input */}
      <section className="watchlist-search-panel">
        <div className="watchlist-input-row">
          <input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            placeholder="Search stock to add (e.g. RELIANCE, TCS, BAJFINANCE)..."
          />

          <button
            type="button"
            className="primary-button-sm"
            onClick={() => handleAddStock(searchQuery)}
            disabled={!searchQuery.trim()}
          >
            + Add to Watchlist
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

        {error && <p className="field-error">{error}</p>}
      </section>

      {/* Saved Equities List */}
      <section className="watchlist-list-panel">
        {stocks.length === 0 ? (
          <div className="empty-state-box">
            <p>Your watchlist is currently empty. Use the search bar above to add stocks.</p>
          </div>
        ) : (
          <div className="watchlist-rows-container">
            {stocks.map((stock) => {
              const q = quotes[stock.symbol];
              const price = q?.price;
              const change = q?.change;
              const changePct = q?.changePercent;
              const positive = (changePct ?? 0) >= 0;
              const score = q?.technicalScore;
              const cleanSym = stock.symbol.replace(".NS", "");

              return (
                <div key={stock.symbol} className="watchlist-row-item">
                  {/* Stock Symbol & Name */}
                  <div
                    className="watchlist-cell-stock"
                    onClick={() => openStock(stock.symbol)}
                  >
                    <strong>{cleanSym}</strong>
                    <span className="watchlist-cell-name">{stock.name}</span>
                  </div>

                  {/* Live Price & Change */}
                  <div className="watchlist-cell-price">
                    <strong>₹{formatNumber(price)}</strong>
                    <span className={positive ? "positive-text" : "negative-text"}>
                      {positive ? "+" : ""}{changePct !== undefined && changePct !== null ? `${changePct.toFixed(2)}%` : "—"}
                      {change !== undefined && change !== null ? ` (${positive ? "+" : ""}₹${formatNumber(change)})` : ""}
                    </span>
                  </div>

                  {/* Technical Score */}
                  <div className="watchlist-cell-score">
                    {score !== null && score !== undefined ? (
                      <span className={`score-badge ${score >= 65 ? "bullish" : score <= 40 ? "bearish" : "neutral"}`}>
                        Score {score}
                      </span>
                    ) : (
                      <span className="score-badge neutral">—</span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="watchlist-cell-actions">
                    <button
                      type="button"
                      className="btn-action-chart"
                      onClick={() => openStock(stock.symbol)}
                    >
                      Chart
                    </button>

                    <button
                      type="button"
                      className="btn-action-ai"
                      onClick={() => openAIForStock(stock.symbol)}
                    >
                      ✦ AI
                    </button>

                    <button
                      type="button"
                      className="btn-action-remove"
                      onClick={() => removeStock(stock.symbol)}
                      title="Remove from watchlist"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default WatchlistPage;