from fastapi import APIRouter, HTTPException

from app.services.market_data.provider import YahooFinanceProvider
from app.services.market_data.service import MarketDataService
from app.services.analysis.technical import (
    calculate_technical_indicators,
)


router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Analysis"],
)


# --------------------------------------------------
# Market data setup
# --------------------------------------------------

provider = YahooFinanceProvider()
market_data_service = MarketDataService(provider)


# --------------------------------------------------
# Stock Technical Analysis
# --------------------------------------------------

@router.get("/{symbol}/analysis")
def get_stock_analysis(
    symbol: str,
    period: str = "1y",
    interval: str = "1d",
):
    """
    Get technical analysis for an Indian stock.

    Example:
    /api/v1/stocks/RELIANCE.NS/analysis?period=1y&interval=1d
    """

    try:
        # --------------------------------------------------
        # Fetch historical market data
        # --------------------------------------------------

        data = market_data_service.get_historical_data(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        # --------------------------------------------------
        # Check whether data exists
        # --------------------------------------------------

        if data.empty:
            raise HTTPException(
                status_code=404,
                detail=f"No market data found for {symbol}",
            )

        # --------------------------------------------------
        # Calculate technical indicators
        # --------------------------------------------------

        analyzed_data = calculate_technical_indicators(
            data
        )

        # --------------------------------------------------
        # Remove rows where indicators are not available
        # --------------------------------------------------

        analyzed_data = analyzed_data.dropna(
            subset=[
                "SMA_20",
                "SMA_50",
                "RSI_14",
                "MACD",
                "MACD_Signal",
                "Volatility_20",
            ]
        )

        # --------------------------------------------------
        # Make sure enough data exists
        # --------------------------------------------------

        if analyzed_data.empty:
            raise HTTPException(
                status_code=422,
                detail=(
                    "Not enough historical data "
                    "for technical analysis."
                ),
            )

        # --------------------------------------------------
        # Get latest trading day
        # --------------------------------------------------

        latest = analyzed_data.iloc[-1]

        # --------------------------------------------------
        # Return analysis result
        # --------------------------------------------------

        return {
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "latest": {
                "close": float(
                    latest["Close"]
                ),
                "sma_20": float(
                    latest["SMA_20"]
                ),
                "sma_50": float(
                    latest["SMA_50"]
                ),
                "ema_20": float(
                    latest["EMA_20"]
                ),
                "rsi_14": float(
                    latest["RSI_14"]
                ),
                "macd": float(
                    latest["MACD"]
                ),
                "macd_signal": float(
                    latest["MACD_Signal"]
                ),
                "macd_histogram": float(
                    latest["MACD_Histogram"]
                ),
                "volatility_20": float(
                    latest["Volatility_20"]
                ),
                "cumulative_return": float(
                    latest["Cumulative_Return"]
                ),
            },
        }

    # --------------------------------------------------
    # Pass through expected HTTP errors
    # --------------------------------------------------

    except HTTPException:
        raise

    # --------------------------------------------------
    # Catch unexpected errors
    # --------------------------------------------------

    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )