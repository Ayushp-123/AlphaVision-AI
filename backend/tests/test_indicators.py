import unittest
import pandas as pd
import numpy as np
from app.services.analysis.technical import calculate_technical_indicators


class TestTechnicalIndicators(unittest.TestCase):
    def setUp(self):
        dates = pd.date_range(start="2026-01-01", periods=60, freq="D")
        np.random.seed(42)
        base_price = 100.0
        returns = np.random.normal(0.001, 0.02, size=60)
        prices = base_price * np.cumprod(1 + returns)

        self.df = pd.DataFrame(
            {
                "Open": prices * 0.99,
                "High": prices * 1.02,
                "Low": prices * 0.98,
                "Close": prices,
                "Volume": np.random.randint(1000, 10000, size=60),
            },
            index=dates,
        )

    def test_calculate_technical_indicators_structure(self):
        result = calculate_technical_indicators(self.df)

        expected_cols = [
            "Open", "High", "Low", "Close", "Volume",
            "SMA_20", "SMA_50", "EMA_20",
            "Daily_Return", "Cumulative_Return",
            "Volatility_20", "RSI_14",
            "MACD", "MACD_Signal", "MACD_Histogram",
        ]

        for col in expected_cols:
            self.assertIn(col, result.columns)

        latest = result.iloc[-1]
        self.assertFalse(np.isnan(latest["SMA_20"]))
        self.assertFalse(np.isnan(latest["SMA_50"]))
        self.assertFalse(np.isnan(latest["EMA_20"]))
        self.assertFalse(np.isnan(latest["RSI_14"]))
        self.assertTrue(0 <= latest["RSI_14"] <= 100)
        self.assertFalse(np.isnan(latest["MACD"]))
        self.assertFalse(np.isnan(latest["Volatility_20"]))

    def test_calculate_technical_indicators_missing_columns(self):
        df_invalid = pd.DataFrame({"Open": [10, 20], "Close": [10, 20]})
        with self.assertRaises(ValueError):
            calculate_technical_indicators(df_invalid)


if __name__ == "__main__":
    unittest.main()
