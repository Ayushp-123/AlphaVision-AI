import type { StockDataPoint } from "../../types/stock";

interface StockSummaryProps {
  symbol: string;
  data: StockDataPoint[];
}

function StockSummary({ symbol, data }: StockSummaryProps) {
  if (!data.length) {
    return null;
  }

  const latest = data[data.length - 1];
  const previous = data.length > 1 ? data[data.length - 2] : latest;

  const priceChange = latest.Close - previous.Close;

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

  return (
    <section>
      <div>
        <h2>{symbol}</h2>

        <div>
          <strong>{formatPrice(latest.Close)}</strong>

          <span>
            {priceChange >= 0 ? "+" : ""}
            {formatPrice(priceChange)} (
            {percentageChange >= 0 ? "+" : ""}
            {percentageChange.toFixed(2)}%)
          </span>
        </div>
      </div>

      <div>
        <div>
          <span>Open</span>
          <strong>{formatPrice(latest.Open)}</strong>
        </div>

        <div>
          <span>High</span>
          <strong>{formatPrice(latest.High)}</strong>
        </div>

        <div>
          <span>Low</span>
          <strong>{formatPrice(latest.Low)}</strong>
        </div>

        <div>
          <span>Volume</span>
          <strong>{formatVolume(latest.Volume)}</strong>
        </div>
      </div>
    </section>
  );
}

export default StockSummary;