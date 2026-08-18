import yfinance as yf


INDIAN_STOCKS = {
    "RELIANCE.NS": "Reliance Industries",
    "TCS.NS": "Tata Consultancy Services",
    "INFY.NS": "Infosys",
    "HDFCBANK.NS": "HDFC Bank",
    "ICICIBANK.NS": "ICICI Bank",
    "SBIN.NS": "State Bank of India",
    "BHARTIARTL.NS": "Bharti Airtel",
    "ITC.NS": "ITC",
    "HINDUNILVR.NS": "Hindustan Unilever",
    "LT.NS": "Larsen & Toubro",
    "AXISBANK.NS": "Axis Bank",
    "KOTAKBANK.NS": "Kotak Mahindra Bank",
    "MARUTI.NS": "Maruti Suzuki",
    "SUNPHARMA.NS": "Sun Pharmaceutical",
    "TATAMOTORS.NS": "Tata Motors",
}


class MarketMoversService:
    """Finds top gaining and losing Indian stocks."""

    def get_market_movers(self, limit: int = 5):

        symbols = list(INDIAN_STOCKS.keys())

        data = yf.download(
            symbols,
            period="5d",
            interval="1d",
            auto_adjust=False,
            progress=False,
            group_by="ticker",
        )

        movers = []

        for symbol in symbols:

            try:
                stock = data[symbol]

                stock = stock.dropna(
                    subset=["Close"]
                )

                if len(stock) < 2:
                    continue

                previous_close = float(
                    stock["Close"].iloc[-2]
                )

                current_price = float(
                    stock["Close"].iloc[-1]
                )

                change = (
                    current_price - previous_close
                )

                change_percent = (
                    change / previous_close
                ) * 100

                movers.append(
                    {
                        "symbol": symbol,
                        "name": INDIAN_STOCKS[symbol],
                        "price": current_price,
                        "change": change,
                        "changePercent": change_percent,
                    }
                )

            except Exception as error:
                print(
                    f"Could not process {symbol}: {error}"
                )

        movers.sort(
            key=lambda stock: stock["changePercent"],
            reverse=True,
        )

        return {
            "gainers": movers[:limit],
            "losers": movers[-limit:][::-1],
        }