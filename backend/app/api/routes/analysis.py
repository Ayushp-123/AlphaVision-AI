"""API Router for Stock Technical Analysis."""

from fastapi import APIRouter, HTTPException

from app.services.market_data.provider import YahooFinanceProvider
from app.services.market_data.service import MarketDataService
from app.services.analysis.technical import calculate_technical_indicators
from app.schemas.analysis import StockAnalysisResponseSchema

router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Analysis"],
)

provider = YahooFinanceProvider()
market_data_service = MarketDataService(provider)


@router.get("/{symbol}/analysis", response_model=StockAnalysisResponseSchema)
def get_stock_analysis(
    symbol: str,
    period: str = "1y",
    interval: str = "1d",
):
    """
    Get multi-indicator technical analysis for an Indian equity.

    Example:
    /api/v1/stocks/RELIANCE.NS/analysis?period=1y&interval=1d
    """
    try:
        data = market_data_service.get_historical_data(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        if data.empty:
            raise HTTPException(
                status_code=404,
                detail=f"No market data found for {symbol}",
            )

        analyzed_data = calculate_technical_indicators(data)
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

        if analyzed_data.empty:
            raise HTTPException(
                status_code=422,
                detail="Not enough historical data for technical analysis.",
            )

        latest = analyzed_data.iloc[-1]

        return {
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "latest": {
                "close": round(float(latest["Close"]), 2),
                "sma_20": round(float(latest["SMA_20"]), 2),
                "sma_50": round(float(latest["SMA_50"]), 2),
                "ema_20": round(float(latest["EMA_20"]), 2),
                "rsi_14": round(float(latest["RSI_14"]), 2),
                "macd": round(float(latest["MACD"]), 2),
                "macd_signal": round(float(latest["MACD_Signal"]), 2),
                "macd_histogram": round(float(latest["MACD_Histogram"]), 2),
                "volatility_20": round(float(latest["Volatility_20"]), 4),
                "cumulative_return": round(float(latest["Cumulative_Return"]), 4),
            },
        }

    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(
            status_code=500,
            detail=str(exc),
        )