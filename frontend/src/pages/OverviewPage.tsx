import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  getMarketOverview,
  getMarketMovers,
  getBatchStockQuotes,
  searchStocks,
  type MarketOverviewResponse,
  type MarketMoversResponse,
  type MarketIndex,
  type MarketMover,
} from "../services/stockService";
import type {
  StockBatchQuoteItem,
  StockDirectoryItem,
} from "../types/stock";
import { useAuth } from "../context/AuthContext";

const POPULAR_TICKERS = [
  { symbol: "RELIANCE.NS", name: "Reliance" },
  { symbol: "TCS.NS", name: "TCS" },
  { symbol: "HDFCBANK.NS", name: "HDFC Bank" },
  { symbol: "INFY.NS", name: "Infosys" },
  { symbol: "TATAMOTORS.NS", name: "Tata Motors" },
  { symbol: "BHARTIARTL.NS", name: "Airtel" },
  { symbol: "HAL.NS", name: "HAL" },
  { symbol: "TITAN.NS", name: "Titan" },
];

const AI_PROMPT_SHORTCUTS = [
  {
    title: "Reliance Momentum",
    query: "Why is Reliance showing positive momentum and what is its technical setup?",
    ticker: "RELIANCE.NS",
  },
  {
    title: "TCS Technical Setup",
    query: "Analyze TCS key moving averages, RSI momentum, and risk factors",
    ticker: "TCS.NS",
  },
  {
    title: "HDFC Bank Breakdown",
    query: "Evaluate HDFC Bank technical health and support levels",
    ticker: "HDFCBANK.NS",
  },
];

function OverviewPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();

  const [marketData, setMarketData] = useState<MarketOverviewResponse | null>(null);
  const [moversData, setMoversData] = useState<MarketMoversResponse | null>(null);
  const [watchlistQuotes, setWatchlistQuotes] = useState<Record<string, StockBatchQuoteItem>>({});
  const [savedSymbols] = useState<string[]>(() => {
    const saved = localStorage.getItem("alphavision_watchlist");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((s: string | { symbol: string }) =>
            typeof s === "string" ? s : s.symbol,
          );
        }
      } catch {
        // fallback to default watchlist
      }
    }
    return ["RELIANCE.NS", "TCS.NS", "HDFCBANK.NS", "INFY.NS"];
  });
  const [loading, setLoading] = useState(true);

  // If redirected from legacy link with ?symbol=..., route to /app/stocks
  useEffect(() => {
    const symbolParam = searchParams.get("symbol");
    if (symbolParam) {
      navigate(`/app/stocks?symbol=${encodeURIComponent(symbolParam)}`, { replace: true });
    }
  }, [searchParams, navigate]);

  // Search autocomplete state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<StockDirectoryItem[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  useEffect(() => {
    let isSubscribed = true;

    async function loadWorkspaceData() {
      try {
        const [overviewRes, moversRes, quotesRes] = await Promise.allSettled([
          getMarketOverview(),
          getMarketMovers(3),
          getBatchStockQuotes(savedSymbols.slice(0, 4)),
        ]);

        if (!isSubscribed) return;

        if (overviewRes.status === "fulfilled") {
          setMarketData(overviewRes.value);
        }
        if (moversRes.status === "fulfilled") {
          setMoversData(moversRes.value);
        }
        if (quotesRes.status === "fulfilled") {
          const map: Record<string, StockBatchQuoteItem> = {};
          quotesRes.value.quotes.forEach((q) => {
            map[q.symbol] = q;
          });
          setWatchlistQuotes(map);
        }
      } catch (err) {
        console.error("Overview data load error:", err);
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    }

    void loadWorkspaceData();

    return () => {
      isSubscribed = false;
    };
  }, [savedSymbols]);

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
        console.error("Overview search failed:", err);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  function handleSelectStock(symbol: string) {
    navigate(`/app/stocks?symbol=${encodeURIComponent(symbol)}`);
  }

  function handlePromptClick(query: string, ticker: string | null) {
    if (ticker) {
      navigate(`/app/ai?ticker=${encodeURIComponent(ticker)}&q=${encodeURIComponent(query)}`);
    } else {
      navigate(`/app/ai?q=${encodeURIComponent(query)}`);
    }
  }

  const userDisplayName = user?.email ? user.email.split("@")[0] : "Trader";

  return (
    <main className="app-page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Welcome, {userDisplayName}</h1>
          <p>Indian equity research workspace and market snapshot.</p>
        </div>
      </div>

      {/* 1. Benchmark Indices (NIFTY 50, SENSEX, BANK NIFTY) */}
      <section className="overview-indices-grid">
        {loading && !marketData ? (
          <div className="market-loading" style={{ gridColumn: "1 / -1" }}>Loading indices...</div>
        ) : (
          marketData?.indices?.map((idx: MarketIndex) => {
            const isPos = (idx.change ?? 0) >= 0;
            return (
              <div key={idx.symbol} className="overview-index-card">
                <div className="index-top">
                  <span className="index-name">{idx.name}</span>
                  <span className="index-exchange">{idx.exchange}</span>
                </div>
                <div className="index-price">
                  ₹{idx.price?.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) ?? "—"}
                </div>
                <div className={`index-change ${isPos ? "positive" : "negative"}`}>
                  {isPos ? "+" : ""}{idx.change?.toFixed(2) ?? "0.00"} ({isPos ? "+" : ""}{idx.changePercent?.toFixed(2) ?? "0.00"}%)
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* 2. Stock Search & Popular Chips */}
      <section className="overview-search-section">
        <div className="overview-search-box">
          <input
            type="text"
            placeholder="Search stock to analyze (e.g. RELIANCE, TCS, HDFCBANK, TATAMOTORS)..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
          />
          <button
            type="button"
            className="primary-button-sm"
            onClick={() => {
              if (searchQuery.trim()) {
                handleSelectStock(searchQuery.trim());
              }
            }}
          >
            Analyze →
          </button>
        </div>

        {/* Autocomplete Dropdown */}
        {showDropdown && searchResults.length > 0 && (
          <div className="watchlist-autocomplete-dropdown" style={{ marginTop: "4px" }}>
            {searchResults.map((item) => (
              <button
                key={item.symbol}
                type="button"
                className="autocomplete-item"
                onClick={() => handleSelectStock(item.symbol)}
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

        <div className="overview-chips-row">
          <span className="chips-label">Popular:</span>
          {POPULAR_TICKERS.map((t) => (
            <button
              key={t.symbol}
              type="button"
              className="stock-chip"
              onClick={() => handleSelectStock(t.symbol)}
            >
              {t.name}
            </button>
          ))}
        </div>
      </section>

      {/* 3. Two Column Split: Watchlist Snapshot | Top Movers */}
      <div className="overview-two-col">
        {/* Watchlist Snapshot */}
        <section className="overview-panel">
          <div className="panel-heading-row">
            <h2>Watchlist Preview</h2>
            <Link to="/app/watchlist" className="panel-link">
              View All ({savedSymbols.length}) →
            </Link>
          </div>

          <div className="overview-list">
            {savedSymbols.slice(0, 4).map((sym) => {
              const q = watchlistQuotes[sym];
              const price = q?.price;
              const change = q?.change;
              const changePct = q?.changePercent;
              const isPos = (change ?? 0) >= 0;
              const cleanSym = sym.replace(".NS", "");

              return (
                <div key={sym} className="overview-list-row" onClick={() => handleSelectStock(sym)}>
                  <div className="list-sym-info">
                    <strong>{cleanSym}</strong>
                    <span className="list-name">{q?.name || "NSE Equity"}</span>
                  </div>

                  <div className="list-score-wrap">
                    {q?.technicalScore !== null && q?.technicalScore !== undefined ? (
                      <span className={`score-badge ${q.technicalScore >= 65 ? "bullish" : q.technicalScore <= 40 ? "bearish" : "neutral"}`}>
                        Score {q.technicalScore}
                      </span>
                    ) : (
                      <span className="score-badge neutral">—</span>
                    )}
                  </div>

                  <div className="list-price-wrap">
                    <strong>
                      ₹{price ? price.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "—"}
                    </strong>
                    <span className={`list-change ${isPos ? "positive" : "negative"}`}>
                      {isPos ? "+" : ""}{changePct !== undefined && changePct !== null ? `${changePct.toFixed(2)}%` : "—"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Market Movers */}
        <section className="overview-panel">
          <div className="panel-heading-row">
            <h2>Market Movers</h2>
            <Link to="/app/markets" className="panel-link">
              Full Markets →
            </Link>
          </div>

          <div className="movers-mini-grid">
            <div className="movers-col">
              <span className="movers-mini-heading gainers">Top Gainers</span>
              {moversData?.gainers?.slice(0, 3).map((g: MarketMover) => (
                <div key={g.symbol} className="movers-mini-row" onClick={() => handleSelectStock(g.symbol)}>
                  <div>
                    <strong>{g.symbol.replace(".NS", "")}</strong>
                    <small>{g.name}</small>
                  </div>
                  <span className="positive-text">+{g.changePercent.toFixed(2)}%</span>
                </div>
              ))}
            </div>

            <div className="movers-col">
              <span className="movers-mini-heading losers">Top Losers</span>
              {moversData?.losers?.slice(0, 3).map((l: MarketMover) => (
                <div key={l.symbol} className="movers-mini-row" onClick={() => handleSelectStock(l.symbol)}>
                  <div>
                    <strong>{l.symbol.replace(".NS", "")}</strong>
                    <small>{l.name}</small>
                  </div>
                  <span className="negative-text">{l.changePercent.toFixed(2)}%</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* 4. Simple AI Research Entry */}
      <section className="overview-ai-section">
        <div className="panel-heading-row">
          <div>
            <h2>AI Research Prompts</h2>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#6b7280" }}>
              Quick multi-factor technical and fundamental intelligence queries.
            </p>
          </div>
          <Link to="/app/ai" className="panel-link">
            AI Workstation →
          </Link>
        </div>

        <div className="overview-prompts-grid">
          {AI_PROMPT_SHORTCUTS.map((p) => (
            <div
              key={p.title}
              className="overview-prompt-card"
              onClick={() => handlePromptClick(p.query, p.ticker)}
            >
              <div className="prompt-card-top">
                <strong>{p.title}</strong>
              </div>
              <p className="prompt-text">"{p.query}"</p>
              <span className="prompt-action">Analyze with AI →</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default OverviewPage;
