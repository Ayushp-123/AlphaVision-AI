import type { StockDataPoint } from "../../types/stock";

type StockHeaderProps = {
  symbol: string;
  data: StockDataPoint[];
  isSaved?: boolean;
  onToggleWatchlist?: () => void;
};

function formatNumber(value: number | undefined) {
  if (value === undefined || Number.isNaN(value)) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatVolume(value: number | undefined) {
  if (value === undefined || Number.isNaN(value)) {
    return "—";
  }

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  }

  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(2)}K`;
  }

  return value.toLocaleString("en-IN");
}

function StockHeader({
  symbol,
  data,
  isSaved = false,
  onToggleWatchlist,
}: StockHeaderProps) {
  const latest = data?.[data.length - 1];
  const previous = data?.[data.length - 2];

  const close = Number(latest?.Close ?? 0);
  const previousClose = Number(previous?.Close ?? close);
  const change = close - previousClose;

  const changePercent =
    previousClose !== 0 ? (change / previousClose) * 100 : 0;

  const positive = change >= 0;
  const cleanSymbol = symbol.replace(".NS", "").replace(".BO", "");

  return (
    <section className="stock-header-card">
      <div className="stock-header-main">
        <div>
          <div className="stock-title-wrap">
            <h1>{cleanSymbol}</h1>
            <span className="stock-exchange-pill">NSE</span>
            {onToggleWatchlist && (
              <button
                type="button"
                className={`watchlist-pill-btn ${isSaved ? "saved" : ""}`}
                onClick={onToggleWatchlist}
                title={isSaved ? "Remove from watchlist" : "Save to watchlist"}
              >
                {isSaved ? "★ Saved" : "+ Watchlist"}
              </button>
            )}
          </div>
          <span className="stock-subtitle">National Stock Exchange of India</span>
        </div>

        <div className="stock-price-box">
          <div className="stock-main-price">₹{formatNumber(close)}</div>
          <div className={`stock-change-pill ${positive ? "positive" : "negative"}`}>
            {positive ? "+" : ""}
            {formatNumber(change)} ({positive ? "+" : ""}
            {changePercent.toFixed(2)}%)
          </div>
        </div>
      </div>

      {/* Metric stats row */}
      <div className="stock-metrics-bar">
        <div className="metric-cell">
          <span className="metric-label">Open</span>
          <strong className="metric-val">₹{formatNumber(Number(latest?.Open))}</strong>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Day High</span>
          <strong className="metric-val">₹{formatNumber(Number(latest?.High))}</strong>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Day Low</span>
          <strong className="metric-val">₹{formatNumber(Number(latest?.Low))}</strong>
        </div>
        <div className="metric-cell">
          <span className="metric-label">Volume</span>
          <strong className="metric-val">{formatVolume(Number(latest?.Volume))}</strong>
        </div>
      </div>
    </section>
  );
}

export default StockHeader;