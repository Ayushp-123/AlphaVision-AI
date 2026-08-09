import pandas as pd
import yfinance as yf


class YahooFinanceProvider:
    """Fetches market data from Yahoo Finance."""

    def get_historical_data(
        self,
        symbol: str,
        period: str = "1mo",
        interval: str = "1d",
    ) -> pd.DataFrame:
        data = yf.download(
            symbol,
            period=period,
            interval=interval,
            auto_adjust=False,
            progress=False,
        )

        if data.empty:
            raise ValueError(f"No market data found for {symbol}")

        return data