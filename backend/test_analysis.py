import yfinance as yf

from app.services.analysis.technical import (
    calculate_technical_indicators,
)


data = yf.download(
    "RELIANCE.NS",
    period="1y",
    interval="1d",
    auto_adjust=False,
)

result = calculate_technical_indicators(data)

print("\n--- COLUMNS ---")
print(result.columns)

print("\n--- LAST 5 ROWS ---")

print(
    result[
        [
            "Close",
            "SMA_20",
            "SMA_50",
            "EMA_20",
            "RSI_14",
            "MACD",
            "MACD_Signal",
            "Volatility_20",
        ]
    ].tail()
)