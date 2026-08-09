from fastapi import APIRouter, HTTPException

from app.services.market_data.provider import YahooFinanceProvider
from app.services.market_data.service import MarketDataService


router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Stocks"],
)


provider = YahooFinanceProvider()
market_data_service = MarketDataService(provider)


@router.get("/{symbol}/history")
def get_stock_history(
    symbol: str,
    period: str = "1mo",
    interval: str = "1d",
):
    try:
        data = market_data_service.get_historical_data(
            symbol=symbol,
            period=period,
            interval=interval,
        )

        data = data.reset_index()

        records = data.to_dict(orient="records")

        return {
            "symbol": symbol.upper(),
            "period": period,
            "interval": interval,
            "count": len(records),
            "data": records,
        }

    except ValueError as error:
        raise HTTPException(
            status_code=404,
            detail=str(error),
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve market data: {error}",
        ) from error