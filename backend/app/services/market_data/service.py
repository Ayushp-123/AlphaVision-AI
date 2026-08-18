import pandas as pd

from app.services.market_data.provider import YahooFinanceProvider


class MarketDataService:
    """Business logic for retrieving and normalizing market data."""

    def __init__(self, provider: YahooFinanceProvider):
        self.provider = provider

    def get_historical_data(
        self,
        symbol: str,
        period: str = "1mo",
        interval: str = "1d",
    ) -> pd.DataFrame:

        data = self.provider.get_historical_data(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        # yfinance can return MultiIndex columns.
        # Convert them into simple column names.
        if isinstance(data.columns, pd.MultiIndex):
            data.columns = data.columns.get_level_values(0)

        required_columns = [
            "Open",
            "High",
            "Low",
            "Close",
            "Volume",
        ]

        # Make sure the provider returned everything we need.
        missing_columns = [
            column for column in required_columns
            if column not in data.columns
        ]

        if missing_columns:
            raise ValueError(
                f"Missing required market data columns: {missing_columns}"
            )

        data = data[required_columns].copy()

        # Remove incomplete rows.
        data = data.dropna(subset=required_columns)

        return data
    