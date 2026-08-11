import { useState } from "react";

import StockChart from "./components/stocks/StockChart";
import StockSummary from "./components/stocks/StockSummary";
import TechnicalAnalysis from "./components/stocks/TechnicalAnalysis";

import {
  getStockAnalysis,
  getStockHistory,
} from "./services/stockService";

import type { StockHistoryResponse } from "./types/stock";
import type { StockAnalysisResponse } from "./types/analysis";

const TIMEFRAMES = [
  { label: "1W", period: "5d" },
  { label: "1M", period: "1mo" },
  { label: "3M", period: "3mo" },
  { label: "6M", period: "6mo" },
  { label: "1Y", period: "1y" },
];

function App() {
  const [symbol, setSymbol] = useState("RELIANCE.NS");

  const [selectedPeriod, setSelectedPeriod] =
    useState("1mo");

  const [stockData, setStockData] =
    useState<StockHistoryResponse | null>(null);

  const [analysis, setAnalysis] =
    useState<StockAnalysisResponse | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchStockData(
    stockSymbol: string,
    period: string,
  ) {
    setLoading(true);
    setError("");

    try {
      // Always fetch enough historical data
      // for technical indicators such as SMA 50.
      const analysisPeriod = "1y";

      const [history, technicalAnalysis] =
        await Promise.all([
          // Chart uses the selected timeframe.
          getStockHistory(
            stockSymbol,
            period,
            "1d",
          ),

          // Technical analysis always uses 1 year
          // of data for reliable calculations.
          getStockAnalysis(
            stockSymbol,
            analysisPeriod,
            "1d",
          ),
        ]);

      setStockData(history);
      setAnalysis(technicalAnalysis);
    } catch (err) {
      console.error(
        "Market data error:",
        err,
      );

      setStockData(null);
      setAnalysis(null);

      setError(
        "Unable to fetch market analysis. Please check the stock symbol and backend.",
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSearch() {
    const trimmedSymbol =
      symbol.trim().toUpperCase();

    if (!trimmedSymbol) {
      setError(
        "Please enter a stock symbol.",
      );
      return;
    }

    setSymbol(trimmedSymbol);

    await fetchStockData(
      trimmedSymbol,
      selectedPeriod,
    );
  }

  async function handleTimeframeChange(
    period: string,
  ) {
    setSelectedPeriod(period);

    const trimmedSymbol =
      symbol.trim().toUpperCase();

    if (!trimmedSymbol) {
      return;
    }

    await fetchStockData(
      trimmedSymbol,
      period,
    );
  }

  return (
    <main>
      <h1>AlphaVision AI</h1>

      <p>
        Indian Market Intelligence Platform
      </p>

      <div>
        <input
          value={symbol}
          onChange={(event) =>
            setSymbol(event.target.value)
          }
          placeholder="Enter stock symbol"
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSearch();
            }
          }}
        />

        <button
          onClick={handleSearch}
          disabled={loading}
        >
          {loading
            ? "Loading..."
            : "Analyze"}
        </button>
      </div>

      {stockData && (
        <div>
          {/* Timeframe buttons */}
          <div>
            {TIMEFRAMES.map(
              (timeframe) => (
                <button
                  key={timeframe.period}
                  onClick={() =>
                    handleTimeframeChange(
                      timeframe.period,
                    )
                  }
                  disabled={loading}
                >
                  {timeframe.label}
                </button>
              ),
            )}
          </div>

          {/* Stock summary */}
          <StockSummary
            symbol={stockData.symbol}
            data={stockData.data}
          />

          {/* Technical analysis */}
          {analysis && (
            <TechnicalAnalysis
              analysis={analysis.latest}
            />
          )}

          {/* Price chart */}
          <StockChart
            data={stockData.data}
          />
        </div>
      )}

      {loading && (
        <p>
          Loading market intelligence...
        </p>
      )}

      {error && (
        <p>
          {error}
        </p>
      )}
    </main>
  );
}

export default App;