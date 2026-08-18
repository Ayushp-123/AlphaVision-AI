import { useState } from "react";

type WatchlistStock = {
  symbol: string;
  name: string;
};

const DEFAULT_STOCKS: WatchlistStock[] = [
  {
    symbol: "RELIANCE.NS",
    name: "Reliance Industries",
  },
  {
    symbol: "TCS.NS",
    name: "Tata Consultancy Services",
  },
  {
    symbol: "INFY.NS",
    name: "Infosys",
  },
];

function WatchlistPage() {
  const [stocks, setStocks] =
    useState<WatchlistStock[]>(
      DEFAULT_STOCKS,
    );

  const [newSymbol, setNewSymbol] =
    useState("");

  const [error, setError] =
    useState("");

  function addStock() {
    setError("");

    const symbol =
      newSymbol.trim().toUpperCase();

    if (!symbol) {
      setError(
        "Enter an NSE stock symbol.",
      );
      return;
    }

    const normalizedSymbol =
      symbol.endsWith(".NS")
        ? symbol
        : `${symbol}.NS`;

    const alreadyExists =
      stocks.some(
        (stock) =>
          stock.symbol ===
          normalizedSymbol,
      );

    if (alreadyExists) {
      setError(
        "This stock is already in your watchlist.",
      );
      return;
    }

    setStocks((current) => [
      ...current,
      {
        symbol: normalizedSymbol,
        name: normalizedSymbol.replace(
          ".NS",
          "",
        ),
      },
    ]);

    setNewSymbol("");
  }

  function removeStock(
    symbol: string,
  ) {
    setStocks((current) =>
      current.filter(
        (stock) =>
          stock.symbol !== symbol,
      ),
    );
  }

  return (
    <main className="app-page">

      <div className="page-header">

        <div>
          <span className="section-label">
            PERSONAL WORKSPACE
          </span>

          <h1>
            Watchlist
          </h1>

          <p>
            Keep the Indian stocks you care
            about close and access them quickly
            for analysis.
          </p>
        </div>

        <div className="watchlist-count">
          {stocks.length} stocks
        </div>

      </div>

      {/* Add stock */}
      <section className="watchlist-add-card">

        <div>
          <span className="section-label">
            ADD STOCK
          </span>

          <h2>
            Add an NSE symbol
          </h2>

          <p>
            Enter a symbol such as RELIANCE,
            TCS or INFY.
          </p>
        </div>

        <div className="watchlist-add-row">

          <input
            value={newSymbol}
            onChange={(event) =>
              setNewSymbol(
                event.target.value,
              )
            }
            onKeyDown={(event) => {
              if (
                event.key === "Enter"
              ) {
                addStock();
              }
            }}
            placeholder="RELIANCE"
          />

          <button
            type="button"
            className="analyze-button"
            onClick={addStock}
          >
            Add to Watchlist
          </button>

        </div>

        {error && (
          <p className="watchlist-error">
            {error}
          </p>
        )}

      </section>

      {/* Watchlist */}
      <section className="watchlist-panel">

        <div className="panel-heading-row">

          <div>
            <span className="section-label">
              SAVED STOCKS
            </span>

            <h2>
              Your Watchlist
            </h2>
          </div>

          <span className="panel-note">
            Local for now
          </span>

        </div>

        <div className="watchlist-list">

          {stocks.length === 0 ? (
            <div className="watchlist-empty">

              <div className="market-empty-icon">
                ☆
              </div>

              <h3>
                Your watchlist is empty
              </h3>

              <p>
                Add an NSE stock above to
                start building your watchlist.
              </p>

            </div>
          ) : (
            stocks.map((stock) => (
              <article
                key={stock.symbol}
                className="watchlist-row"
              >

                <div className="watchlist-stock">

                  <div className="watchlist-symbol">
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

                <div className="watchlist-placeholder">

                  <span>
                    Market data
                  </span>

                  <strong>
                    —
                  </strong>

                </div>

                <button
                  type="button"
                  className="remove-watchlist"
                  onClick={() =>
                    removeStock(
                      stock.symbol,
                    )
                  }
                  aria-label={`Remove ${stock.symbol}`}
                >
                  Remove
                </button>

              </article>
            ))
          )}

        </div>

      </section>

      <section className="watchlist-info">

        <div className="watchlist-info-icon">
          ✦
        </div>

        <div>
          <strong>
            What's next?
          </strong>

          <p>
            We'll connect this watchlist to
            live market prices and Firebase
            persistence so your stocks stay
            saved across devices.
          </p>
        </div>

      </section>

    </main>
  );
}

export default WatchlistPage;