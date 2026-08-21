import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

type MarketIndex = {
  name: string;
  symbol: string;
  exchange: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  status: string;
};

type MarketMover = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
};

const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL ||
  "http://127.0.0.1:8000";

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
  const [indices, setIndices] =
    useState<MarketIndex[]>([]);

  const [gainers, setGainers] =
    useState<MarketMover[]>([]);

  const [losers, setLosers] =
    useState<MarketMover[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const navigate = useNavigate();

  useEffect(() => {
    async function fetchMarketData() {
      try {
        setLoading(true);
        setError("");

        // =============================
        // FETCH MARKET OVERVIEW
        // =============================

        const overviewResponse = await fetch(
          `${BACKEND_URL}/api/v1/stocks/market-overview`
        );

        if (!overviewResponse.ok) {
          throw new Error(
            `Market overview returned ${overviewResponse.status}`
          );
        }

        const overviewData =
          await overviewResponse.json();

        setIndices(
          overviewData.indices || []
        );

        // =============================
        // FETCH MARKET MOVERS
        // =============================

        const moversResponse = await fetch(
          `${BACKEND_URL}/api/v1/stocks/market-movers?limit=5`
        );

        if (!moversResponse.ok) {
          throw new Error(
            `Market movers returned ${moversResponse.status}`
          );
        }

        const moversData =
          await moversResponse.json();

        setGainers(
          moversData.gainers || []
        );

        setLosers(
          moversData.losers || []
        );
      } catch (err) {
        console.error(
          "Failed to fetch market data:",
          err
        );

        setError(
          "Unable to load live market data. Make sure the backend is running."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchMarketData();
  }, []);

  // =============================
  // OPEN STOCK
  // =============================

  function openStock(symbol: string) {
    navigate(
      `/app?symbol=${encodeURIComponent(symbol)}`
    );
  }

  return (
    <main className="app-page">

      {/* ============================= */}
      {/* PAGE HEADER */}
      {/* ============================= */}

      <div className="page-header">

        <div>
          <span className="section-label">
            INDIAN MARKETS
          </span>

          <h1>
            Market Overview
          </h1>

          <p>
            Track major Indian market indices
            and understand the broader market
            before analyzing individual stocks.
          </p>
        </div>

        <div className="market-page-status">
          <span className="market-dot" />
          NSE / BSE
        </div>

      </div>

      {/* ============================= */}
      {/* ERROR */}
      {/* ============================= */}

      {error && (
        <div className="error-card">

          <strong>
            Market data unavailable
          </strong>

          <p>
            {error}
          </p>

        </div>
      )}

      {/* ============================= */}
      {/* MARKET INDICES */}
      {/* ============================= */}

      <section className="market-index-grid">

        {loading ? (

          <>
            <article className="market-index-card">
              <strong>
                Loading NIFTY 50...
              </strong>
            </article>

            <article className="market-index-card">
              <strong>
                Loading SENSEX...
              </strong>
            </article>

            <article className="market-index-card">
              <strong>
                Loading BANK NIFTY...
              </strong>
            </article>
          </>

        ) : (

          indices.map((index) => {

            const positive =
              (index.changePercent ?? 0) >= 0;

            return (
              <article
                key={index.symbol}
                className="market-index-card"
              >

                <div className="market-index-top">

                  <div>

                    <span>
                      {index.exchange} INDEX
                    </span>

                    <h2>
                      {index.name}
                    </h2>

                  </div>

                  <div className="index-symbol">
                    {index.symbol}
                  </div>

                </div>

                <div className="market-index-price">

                  <strong>
                    {formatNumber(index.price)}
                  </strong>

                  {index.changePercent !== null && (
                    <span
                      className={
                        positive
                          ? "positive-text"
                          : "negative-text"
                      }
                    >
                      {positive ? "+" : ""}
                      {index.changePercent.toFixed(2)}
                      %
                    </span>
                  )}

                </div>

                <div className="market-mini-row">

                  <div>

                    <span>
                      LAST
                    </span>

                    <strong>
                      ₹{formatNumber(index.price)}
                    </strong>

                  </div>

                  <div>

                    <span>
                      CHANGE
                    </span>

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
                        : `${
                            index.change >= 0
                              ? "+"
                              : "-"
                          }₹${formatNumber(
                            Math.abs(index.change)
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

      {/* ============================= */}
      {/* MARKET MOVERS */}
      {/* ============================= */}

      <section className="market-content-grid">

        {/* ============================= */}
        {/* TOP GAINERS */}
        {/* ============================= */}

        <div className="market-panel">

          <div className="panel-heading-row">

            <div>

              <span className="section-label">
                MARKET MOVERS
              </span>

              <h2>
                Top Gainers
              </h2>

            </div>

            <span className="panel-note">
              Top 5
            </span>

          </div>

          <div className="market-movers-list">

            {loading ? (

              <div className="market-loading">
                Loading gainers...
              </div>

            ) : gainers.length === 0 ? (

              <div className="market-empty-list">

                <div className="market-empty-icon">
                  ↗
                </div>

                <h3>
                  No gainers available
                </h3>

                <p>
                  Market mover data is currently
                  unavailable.
                </p>

              </div>

            ) : (

              gainers.map((stock) => (

                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() =>
                    openStock(stock.symbol)
                  }
                >

                  <div className="mover-company">

                    <div className="mover-avatar">
                      {stock.name
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>

                      <strong>
                        {stock.name}
                      </strong>

                      <span>
                        {stock.symbol}
                      </span>

                    </div>

                  </div>

                  <div className="mover-price">

                    <strong>
                      ₹{formatNumber(stock.price)}
                    </strong>

                    <span className="positive-text">
                      +₹
                      {formatNumber(
                        Math.abs(stock.change)
                      )}
                    </span>

                  </div>

                  <div className="mover-percent positive-text">

                    +
                    {stock.changePercent.toFixed(2)}
                    %

                  </div>

                </button>

              ))
            )}

          </div>

        </div>

        {/* ============================= */}
        {/* TOP LOSERS */}
        {/* ============================= */}

        <div className="market-panel">

          <div className="panel-heading-row">

            <div>

              <span className="section-label">
                MARKET MOVERS
              </span>

              <h2>
                Top Losers
              </h2>

            </div>

            <span className="panel-note">
              Top 5
            </span>

          </div>

          <div className="market-movers-list">

            {loading ? (

              <div className="market-loading">
                Loading losers...
              </div>

            ) : losers.length === 0 ? (

              <div className="market-empty-list">

                <div className="market-empty-icon">
                  ↘
                </div>

                <h3>
                  No losers available
                </h3>

                <p>
                  Market mover data is currently
                  unavailable.
                </p>

              </div>

            ) : (

              losers.map((stock) => (

                <button
                  key={stock.symbol}
                  type="button"
                  className="mover-row mover-row-button"
                  onClick={() =>
                    openStock(stock.symbol)
                  }
                >

                  <div className="mover-company">

                    <div className="mover-avatar">
                      {stock.name
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div>

                      <strong>
                        {stock.name}
                      </strong>

                      <span>
                        {stock.symbol}
                      </span>

                    </div>

                  </div>

                  <div className="mover-price">

                    <strong>
                      ₹{formatNumber(stock.price)}
                    </strong>

                    <span className="negative-text">
                      -₹
                      {formatNumber(
                        Math.abs(stock.change)
                      )}
                    </span>

                  </div>

                  <div className="mover-percent negative-text">

                    -
                    {Math.abs(
                      stock.changePercent
                    ).toFixed(2)}
                    %

                  </div>

                </button>

              ))
            )}

          </div>

        </div>

      </section>

      {/* ============================= */}
      {/* SECTORS */}
      {/* ============================= */}

      <section className="market-panel market-sectors">

        <div className="panel-heading-row">

          <div>

            <span className="section-label">
              SECTOR INTELLIGENCE
            </span>

            <h2>
              Indian Market Sectors
            </h2>

          </div>

          <span className="panel-note">
            Planned
          </span>

        </div>

        <div className="sector-grid">

          {[
            "IT",
            "Banking",
            "Energy",
            "Pharma",
            "Auto",
            "FMCG",
          ].map((sector) => (

            <div
              key={sector}
              className="sector-card"
            >

              <span>
                {sector}
              </span>

              <strong>
                —
              </strong>

              <small>
                Data integration next
              </small>

            </div>

          ))}

        </div>

      </section>

    </main>
  );
}

export default MarketsPage;