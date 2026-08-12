type StockHeaderProps = {
  symbol: string;
  data: any[];
};

function formatNumber(
  value: number | undefined,
) {
  if (
    value === undefined ||
    Number.isNaN(value)
  ) {
    return "—";
  }

  return value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatVolume(
  value: number | undefined,
) {
  if (
    value === undefined ||
    Number.isNaN(value)
  ) {
    return "—";
  }

  if (value >= 1_000_000) {
    return `${(
      value / 1_000_000
    ).toFixed(2)}M`;
  }

  if (value >= 1_000) {
    return `${(
      value / 1_000
    ).toFixed(2)}K`;
  }

  return value.toLocaleString(
    "en-IN",
  );
}

function StockHeader({
  symbol,
  data,
}: StockHeaderProps) {
  const latest =
    data?.[data.length - 1];

  const previous =
    data?.[data.length - 2];

  const close =
    Number(latest?.Close ?? 0);

  const previousClose =
    Number(previous?.Close ?? close);

  const change =
    close - previousClose;

  const changePercent =
    previousClose !== 0
      ? (change / previousClose) * 100
      : 0;

  const positive = change >= 0;

  const companyName =
    symbol === "RELIANCE.NS"
      ? "Reliance Industries"
      : symbol.replace(
          ".NS",
          "",
        );

  return (
    <section className="stock-header">

      <div className="stock-title-row">

        <div className="stock-title">

          <div className="stock-symbol-box">
            {companyName
              .charAt(0)
              .toUpperCase()}
          </div>

          <div>
            <div className="stock-company-name">
              {companyName}
            </div>

            <div className="stock-meta">
              {symbol}
              <span>•</span>
              NSE Equity
            </div>
          </div>

        </div>

        <div className="market-open">

          <span className="market-dot" />

          Market Open

        </div>

      </div>

      <div className="stock-price-row">

        <div>

          <div className="stock-price">
            ₹{formatNumber(close)}
          </div>

          <div
            className={
              positive
                ? "stock-change positive"
                : "stock-change negative"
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
          Latest market data
        </div>

      </div>

      <div className="stock-metrics">

        <div className="stock-metric">
          <span>OPEN</span>
          <strong>
            ₹{formatNumber(
              Number(latest?.Open),
            )}
          </strong>
        </div>

        <div className="stock-metric">
          <span>HIGH</span>
          <strong>
            ₹{formatNumber(
              Number(latest?.High),
            )}
          </strong>
        </div>

        <div className="stock-metric">
          <span>LOW</span>
          <strong>
            ₹{formatNumber(
              Number(latest?.Low),
            )}
          </strong>
        </div>

        <div className="stock-metric">
          <span>VOLUME</span>
          <strong>
            {formatVolume(
              Number(latest?.Volume),
            )}
          </strong>
        </div>

      </div>

    </section>
  );
}

export default StockHeader;