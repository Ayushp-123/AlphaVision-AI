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
    navigate(`/app?symbol=${encodeURIComponent(symbol)}`);
  }

  return (
    <main className="app-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <span className="section-label">INDIAN MARKETS</span>
          <h1>Market Overview</h1>
          <p>
            Track major Indian market indices, real-time sectoral trends, and top gainers/losers before analyzing individual stocks.
          </p>
        </div>

        <div className="market-page-status">
          <span className="market-dot" />
          NSE / BSE LIVE
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="error-card">
          <strong>Market data unavailable</strong>
          <p>{error}</p>
        </div>
      )}

      {/* Market Indices (NIFTY 50, SENSEX, BANK NIFTY) */}
      <section className="market-index-grid">
        {loading ? (
          <>
            <article className="market-index-card">
              <strong>Loading NIFTY 50...</strong>
            </article>
            <article className="market-index-card">
              <strong>Loading SENSEX...</strong>
            </article>
            <article className="market-index-card">
              <strong>Loading BANK NIFTY...</strong>
            </article>
          </>
        ) : (
          indices.map((index) => {
            const positive = (index.changePercent ?? 0) >= 0;

            return (
              <article key={index.symbol} className="market-index-card">
                <div className="market-index-top">
                  <div>
                    <span>{index.exchange} INDEX</span>
                    <h2>{index.name}</h2>
                  </div>

                  <div className="index-symbol">{index.symbol}</div>
                </div>

                <div className="market-index-price">
                  <strong>{formatNumber(index.price)}</strong>

                  {index.changePercent !== null && (
                    <span className={positive ? "positive-text" : "negative-text"}>
                      {positive ? "+" : ""}
                      {index.changePercent.toFixed(2)}%
                    </span>
                  )}
                </div>

                <div className="market-mini-row">
                  <div>
                    <span>LAST</span>
                    <strong>₹{formatNumber(index.price)}</strong>
                  </div>

                  <div>
                    <span>CHANGE</span>
                    <strong
                      className={
                        index.change === null
                          ? ""
                          : positive
                            ? "positive-text"
                            : "negative-text"
                      }
                    >
                      {index.change === null
                        ? "—"
                        : `${index.change >= 0 ? "+" : "-"}₹${formatNumber(
                            Math.abs(index.change),
                          )}`}
                    </strong>
                  </div>
                </div>

                <div className="market-data-status">
                  <span className="market-dot" />
                  Market data available
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Market Movers: Gainers & Losers */}
      <section className="market-content-grid">
        {/* Top Gainers */}
        <div className="market-panel">
          <div className="panel-heading-row">
            <div>
              <span className="section-label">MARKET MOVERS</span>
              <h2>Top Gainers</h2>
            </div>

            <span className="panel-note">Top 5</span>
          </div>

          <div className="market-movers-list">
            {loading ? (
              <div className="market-loading">Loading gainers...</div>
            ) : gainers.length === 0 ? (
              <div className="market-empty-list">
                <div className="market-empty-icon">↗</div>
                <h3>No gainers available</h3>
                <p>Market mover data is currently unavailable.</p>
              </div>
            ) : (
              gainers.map((stock) => (
                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() => openStock(stock.symbol)}
                >
                  <div className="mover-company">
                    <div className="mover-avatar">
                      {stock.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{stock.name}</strong>
                      <span>{stock.symbol}</span>
                    </div>
                  </div>

                  <div className="mover-price">
                    <strong>₹{formatNumber(stock.price)}</strong>

                    <span className="positive-text">
                      +₹{formatNumber(Math.abs(stock.change))}
                    </span>
                  </div>

                  <div className="mover-percent positive-text">
                    +{stock.changePercent.toFixed(2)}%
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        {/* Top Losers */}
        <div className="market-panel">
          <div className="panel-heading-row">
            <div>
              <span className="section-label">MARKET MOVERS</span>
              <h2>Top Losers</h2>
            </div>

            <span className="panel-note">Top 5</span>
          </div>

          <div className="market-movers-list">
            {loading ? (
              <div className="market-loading">Loading losers...</div>
            ) : losers.length === 0 ? (
              <div className="market-empty-list">
                <div className="market-empty-icon">↘</div>
                <h3>No losers available</h3>
                <p>Market mover data is currently unavailable.</p>
              </div>
            ) : (
              losers.map((stock) => (
                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() => openStock(stock.symbol)}
                >
                  <div className="mover-company">
                    <div className="mover-avatar">
                      {stock.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <strong>{stock.name}</strong>
                      <span>{stock.symbol}</span>
                    </div>
                  </div>

                  <div className="mover-price">
                    <strong>₹{formatNumber(stock.price)}</strong>

                    <span className="negative-text">
                      -₹{formatNumber(Math.abs(stock.change))}
                    </span>
                  </div>

                  <div className="mover-percent negative-text">
                    -{Math.abs(stock.changePercent).toFixed(2)}%
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Live Sector Intelligence Section */}
      <section className="market-panel market-sectors">
        <div className="panel-heading-row">
          <div>
            <span className="section-label">SECTOR INTELLIGENCE</span>
            <h2>Indian Market Sectors</h2>
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#64748b" }}>
              Real-time performance across primary NSE Sectoral Indices.
            </p>
          </div>

          <span className="panel-note">Live Tracking ({sectors.length} Sectors)</span>
        </div>

        <div className="sector-grid">
          {loading ? (
            <div className="market-loading">Loading live sectoral indices...</div>
          ) : sectors.length === 0 ? (
            <div className="market-empty-list">
              <p>Sector data currently syncing.</p>
            </div>
          ) : (
            sectors.map((sec) => {
              const positive = (sec.changePercent ?? 0) >= 0;
              return (
                <div key={sec.symbol} className="sector-card">
                  <div className="sector-card-top">
                    <span>{sec.name}</span>
                    {sec.changePercent !== null && (
                      <span className={`sector-pill ${positive ? "positive" : "negative"}`}>
                        {positive ? "+" : ""}
                        {sec.changePercent.toFixed(2)}%
                      </span>
                    )}
                  </div>

                  <strong>
                    {sec.price !== null ? `₹${formatNumber(sec.price)}` : "—"}
                  </strong>

                  <small>{sec.sector}</small>

                  {sec.topStocks && sec.topStocks.length > 0 && (
                    <div className="sector-stocks-row">
                      {sec.topStocks.slice(0, 3).map((stk) => (
                        <button
                          key={stk}
                          type="button"
                          className="sector-mini-stock"
                          onClick={() => openStock(stk)}
                          title={`Analyze ${stk}`}
                        >
                          {stk.replace(".NS", "")}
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