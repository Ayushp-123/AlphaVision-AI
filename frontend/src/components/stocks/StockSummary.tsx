import type { StockDataPoint } from "../../types/stock";

interface StockSummaryProps {
  symbol: string;
  data: StockDataPoint[];
}

function StockSummary({
  symbol,
  data,
}: StockSummaryProps) {
  if (!data.length) {
    return null;
  }

  const latest = data[data.length - 1];

  const previous =
    data.length > 1
      ? data[data.length - 2]
      : latest;

  const priceChange =
    latest.Close - previous.Close;

  const percentageChange =
    previous.Close !== 0
      ? (priceChange / previous.Close) * 100
      : 0;

  const formatPrice = (value: number) =>
    `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatVolume = (value: number) => {
    if (value >= 1_000_000) {
      return `${(value / 1_000_000).toFixed(2)}M`;
    }

    if (value >= 1_000) {
      return `${(value / 1_000).toFixed(2)}K`;
    }

    return value.toString();
  };

  const isPositive = priceChange >= 0;

  return (
    <section className="stock-card">

      <div className="stock-heading">

        <div>
          <span className="section-label">
            NSE EQUITY
          </span>

          <h2>{symbol}</h2>
        </div>

        <div className="price-block">

          <strong>
            {formatPrice(latest.Close)}
          </strong>

          <span
            className={
              isPositive
                ? "price-change positive"
                : "price-change negative"
            }
          >
            {isPositive ? "+" : ""}
            {formatPrice(priceChange)}

            {" "}

            ({isPositive ? "+" : ""}
            {percentageChange.toFixed(2)}%)
          </span>

        </div>

      </div>

      <div className="market-stats">

        <div className="stat">
          <span>Open</span>
          <strong>
            {formatPrice(latest.Open)}
          </strong>
        </div>

        <div className="stat">
          <span>High</span>
          <strong>
            {formatPrice(latest.High)}
          </strong>
        </div>

        <div className="stat">
          <span>Low</span>
          <strong>
            {formatPrice(latest.Low)}
          </strong>
        </div>

        <div className="stat">
          <span>Volume</span>
          <strong>
            {formatVolume(latest.Volume)}
          </strong>
        </div>

      </div>

    </section>
  );
}

export default StockSummary;