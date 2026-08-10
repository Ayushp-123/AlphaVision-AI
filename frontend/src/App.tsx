import { useState } from "react";
import StockChart from "./components/stocks/StockChart";
import StockSummary from "./components/stocks/StockSummary";
import { getStockHistory } from "./services/stockService";
import type { StockHistoryResponse } from "./types/stock";

function App() {
  const [symbol, setSymbol] = useState("RELIANCE.NS");
  const [stockData, setStockData] =
    useState<StockHistoryResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch() {
    const trimmedSymbol = symbol.trim().toUpperCase();

    if (!trimmedSymbol) {
      setError("Please enter a stock symbol.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getStockHistory(trimmedSymbol);
      setStockData(data);
    } catch (err) {
      console.error(err);
      setStockData(null);
      setError("Unable to fetch stock data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main>
      <h1>AlphaVision AI</h1>

      <p>Indian Market Intelligence Platform</p>

      <div>
        <input
          value={symbol}
          onChange={(event) => setSymbol(event.target.value)}
          placeholder="Enter stock symbol"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
        />

        <button onClick={handleSearch} disabled={loading}>
          {loading ? "Loading..." : "Analyze"}
        </button>
      </div>

      {error && <p>{error}</p>}

      {stockData && (
        <section>
          <StockSummary
            symbol={stockData.symbol}
            data={stockData.data}
          />

          <StockChart data={stockData.data} />
        </section>
      )}
    </main>
  );
}

export default App;