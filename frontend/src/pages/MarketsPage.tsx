import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMarketOverview,
  getMarketMovers,
  getSectorOverview,
  type MarketIndex,
  type MarketMover,
} from "../services/stockService";
import type { SectorIndexItem } from "../types/stock";

function formatNumber(value: number | null) {
  if (value === null) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function MarketsPage() {
  const [indices, setIndices] = useState<MarketIndex[]>([]);
  const [gainers, setGainers] = useState<MarketMover[]>([]);
  const [losers, setLosers] = useState<MarketMover[]>([]);
  const [sectors, setSectors] = useState<SectorIndexItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    let isSubscribed = true;

    async function fetchMarketData() {
      try {
        setLoading(true);
        setError("");

        const [overviewData, moversData, sectorData] = await Promise.all([
          getMarketOverview(),
          getMarketMovers(5),
          getSectorOverview(),
        ]);

        if (!isSubscribed) return;

        setIndices(overviewData.indices || []);
        setGainers(moversData.gainers || []);
        setLosers(moversData.losers || []);
        setSectors(sectorData.sectors || []);
      } catch (err) {
        if (!isSubscribed) return;
        console.error("Failed to fetch market data:", err);
        setError(
          "Unable to load live market data. Make sure the backend is running.",
        );
      } finally {
        if (isSubscribed) {
          setLoading(false);
        }
      }
    }

    void fetchMarketData();

    return () => {
      isSubscribed = false;
    };
  }, []);

  function openStock(symbol: string) {
    navigate(`/app/stocks?symbol=${encodeURIComponent(symbol)}`);
  }

  return (
    <main className="app-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Markets Overview</h1>
          <p>
            Major Indian benchmark indices, daily movers, and sectoral performance.
          </p>
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-card">
          <strong>Market data unavailable</strong>
          <p>{error}</p>
        </div>
      )}

      {/* 1. Market Indices (NIFTY 50, SENSEX, BANK NIFTY) */}
      <section className="market-index-grid">
        {loading ? (
          <div className="market-loading" style={{ gridColumn: "1 / -1" }}>Loading market indices...</div>
        ) : (
          indices.map((index) => {
            const positive = (index.changePercent ?? 0) >= 0;

            return (
              <article key={index.symbol} className="market-index-card">
                <div className="market-index-top">
                  <h2>{index.name}</h2>
                  <span className="index-symbol">{index.exchange}</span>
                </div>

                <div className="market-index-price">
                  <strong>₹{formatNumber(index.price)}</strong>
                  {index.changePercent !== null && (
                    <span className={positive ? "positive-text" : "negative-text"}>
                      {positive ? "+" : ""}
                      {index.change !== null ? `₹${formatNumber(index.change)} ` : ""}
                      ({positive ? "+" : ""}{index.changePercent.toFixed(2)}%)
                    </span>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* 2. Market Movers: Gainers & Losers */}
      <section className="market-content-grid">
        {/* Top Gainers */}
        <div className="market-panel">
          <div className="panel-heading-row">
            <h2>Top Gainers</h2>
            <span className="panel-note">NSE Large & Midcap</span>
          </div>

          <div className="market-movers-list">
            {loading ? (
              <div className="market-loading">Loading gainers...</div>
            ) : gainers.length === 0 ? (
              <div className="market-empty-list">No gainers available.</div>
            ) : (
              gainers.map((stock) => (
                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() => openStock(stock.symbol)}
                >
                  <div>
                    <strong>{stock.symbol.replace(".NS", "")}</strong>
                    <span className="mover-subname">{stock.name}</span>
                  </div>

                  <div className="mover-price">
                    <strong>₹{formatNumber(stock.price)}</strong>
                    <span className="positive-text">+{stock.changePercent.toFixed(2)}%</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Top Losers */}
        <div className="market-panel">
          <div className="panel-heading-row">
            <h2>Top Losers</h2>
            <span className="panel-note">NSE Large & Midcap</span>
          </div>

          <div className="market-movers-list">
            {loading ? (
              <div className="market-loading">Loading losers...</div>
            ) : losers.length === 0 ? (
              <div className="market-empty-list">No losers available.</div>
            ) : (
              losers.map((stock) => (
                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() => openStock(stock.symbol)}
                >
                  <div>
                    <strong>{stock.symbol.replace(".NS", "")}</strong>
                    <span className="mover-subname">{stock.name}</span>
                  </div>

                  <div className="mover-price">
                    <strong>₹{formatNumber(stock.price)}</strong>
                    <span className="negative-text">{stock.changePercent.toFixed(2)}%</span>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* 3. Sector Intelligence */}
      <section className="market-panel" style={{ marginTop: "24px" }}>
        <div className="panel-heading-row">
          <div>
            <h2>Sector Performance</h2>
            <p style={{ margin: "2px 0 0", fontSize: "13px", color: "#6b7280" }}>
              Daily price performance across primary National Stock Exchange sectoral indices.
            </p>
          </div>
          <span className="panel-note">{sectors.length} Sectors</span>
        </div>

        <div className="sectors-grid">
          {loading ? (
            <div className="market-loading" style={{ gridColumn: "1 / -1" }}>Loading sector indices...</div>
          ) : (
            sectors.map((sec) => {
              const pos = (sec.changePercent ?? 0) >= 0;
              return (
                <div key={sec.symbol} className="sector-card">
                  <div className="sector-card-top">
                    <div>
                      <strong>{sec.name}</strong>
                      <span className="sector-sub">{sec.sector}</span>
                    </div>

                    <div className="sector-price-col">
                      <span className="sector-val">
                        ₹{sec.price ? sec.price.toLocaleString("en-IN", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : "—"}
                      </span>
                      <span className={`sector-change ${pos ? "positive" : "negative"}`}>
                        {pos ? "+" : ""}{sec.changePercent?.toFixed(2) ?? "0.00"}%
                      </span>
                    </div>
                  </div>

                  {sec.topStocks && sec.topStocks.length > 0 && (
                    <div className="sector-constituents">
                      {sec.topStocks.map((ticker) => (
                        <button
                          key={ticker}
                          type="button"
                          className="sector-chip"
                          onClick={() => openStock(ticker)}
                          title={`Analyze ${ticker}`}
                        >
                          {ticker.replace(".NS", "")}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

export default MarketsPage;