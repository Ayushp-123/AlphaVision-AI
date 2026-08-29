import type { StockDataPoint } from "../../types/stock";

type StockHeaderProps = {
  symbol: string;
  data: StockDataPoint[];
  isSaved?: boolean;
  onToggleWatchlist?: () => void;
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
  "HINDUNILVR.NS": "Hindustan Unilever Ltd.",
  "LT.NS": "Larsen & Toubro Ltd.",
  "AXISBANK.NS": "Axis Bank Ltd.",
  "KOTAKBANK.NS": "Kotak Mahindra Bank Ltd.",
  "MARUTI.NS": "Maruti Suzuki India Ltd.",
  "SUNPHARMA.NS": "Sun Pharmaceutical Industries Ltd.",
  "TATAMOTORS.NS": "Tata Motors Ltd.",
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
  const normalizedKey = symbol.toUpperCase();
  const companyName =
    KNOWN_STOCK_NAMES[normalizedKey] ||
    symbol.replace(".NS", "").replace(".BO", "");

  return (
    <section className="stock-header">
      <div className="stock-title-row">
        <div className="stock-title">
          <div className="stock-symbol-box">
            {companyName.charAt(0).toUpperCase()}
          </div>

          <div>
            <div className="stock-company-name">{companyName}</div>

            <div className="stock-meta">
              {symbol}
              <span>•</span>
              NSE Equity
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          {onToggleWatchlist && (
            <button
              type="button"
              className={`watchlist-toggle-btn ${isSaved ? "saved" : ""}`}
              onClick={onToggleWatchlist}
              title={isSaved ? "Remove from watchlist" : "Add to watchlist"}
            >
              <span>{isSaved ? "★" : "☆"}</span>
              <span>{isSaved ? "Saved" : "Watchlist"}</span>
            </button>
          )}

          <div className="market-open">
            <span className="market-dot" />
            Live Market Data
          </div>
        </div>
      </div>

      <div className="stock-price-row">
        <div>
          <div className="stock-price">₹{formatNumber(close)}</div>

          <div
            className={
              positive ? "stock-change positive" : "stock-change negative"
            }
          >
            {positive ? "+" : ""}
            ₹{formatNumber(change)}
            <span>
              ({positive ? "+" : ""}
              {changePercent.toFixed(2)}%)
            </span>
          </div>
        </div>

        <div className="stock-date">
          {latest?.Date ? `Date: ${latest.Date}` : "Latest Market Session"}
        </div>
      </div>

      <div className="stock-metrics">
        <div className="stock-metric">
          <span>OPEN</span>
          <strong>₹{formatNumber(Number(latest?.Open))}</strong>
        </div>

        <div className="stock-metric">
          <span>DAY HIGH</span>
          <strong>₹{formatNumber(Number(latest?.High))}</strong>
        </div>

        <div className="stock-metric">
          <span>DAY LOW</span>
          <strong>₹{formatNumber(Number(latest?.Low))}</strong>
        </div>

        <div className="stock-metric">
          <span>VOLUME</span>
          <strong>{formatVolume(Number(latest?.Volume))}</strong>
        </div>
      </div>
    </section>
  );
}

export default StockHeader;