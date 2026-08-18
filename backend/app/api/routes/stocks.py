from fastapi import APIRouter, HTTPException

from app.services.market_data.provider import YahooFinanceProvider
from app.services.market_data.service import MarketDataService
from app.services.market_data.movers import MarketMoversService

router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Stocks"],
)


provider = YahooFinanceProvider()
market_data_service = MarketDataService(provider)
movers_service = MarketMoversService()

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

        # Convert pandas timestamps into JSON-safe strings
        if "Date" in data.columns:
            data["Date"] = data["Date"].astype(str)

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


@router.get("/market-movers")
def get_market_movers(limit: int = 5):
    try:
        return movers_service.get_market_movers(
            limit=limit
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve market movers: {error}",
        ) from error

@router.get("/market-overview")
def get_market_overview():
    """
    Return the latest data for major Indian market indices.
    """

    indices = [
        {
            "name": "NIFTY 50",
            "symbol": "^NSEI",
            "exchange": "NSE",
        },
        {
            "name": "SENSEX",
            "symbol": "^BSESN",
            "exchange": "BSE",
        },
        {
            "name": "BANK NIFTY",
            "symbol": "^NSEBANK",
            "exchange": "NSE",
        },
    ]

    results = []

    for index in indices:
        try:
            data = market_data_service.get_historical_data(
                symbol=index["symbol"],
                period="5d",
                interval="1d",
            )

            if data.empty:
                raise ValueError("No market data available")

            latest = data.iloc[-1]

            current_price = float(latest["Close"])
            open_price = float(latest["Open"])

            change = current_price - open_price

            change_percent = (
                (change / open_price) * 100
                if open_price != 0
                else 0
            )

            results.append(
                {
                    "name": index["name"],
                    "symbol": index["symbol"],
                    "exchange": index["exchange"],
                    "price": current_price,
                    "change": change,
                    "changePercent": change_percent,
                    "status": "available",
                }
            )

        except Exception as error:
            results.append(
                {
                    "name": index["name"],
                    "symbol": index["symbol"],
                    "exchange": index["exchange"],
                    "price": None,
                    "change": None,
                    "changePercent": None,
                    "status": "unavailable",
                    "error": str(error),
                }
            )

    return {
        "count": len(results),
        "indices": results,
    }