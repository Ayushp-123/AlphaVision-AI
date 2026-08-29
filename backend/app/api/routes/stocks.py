"""API Router for Indian Stock Market Data."""

from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from app.services.market_data.provider import YahooFinanceProvider
from app.services.market_data.service import MarketDataService
from app.services.market_data.movers import MarketMoversService
from app.services.market_data.sectors import SectorService
from app.services.market_data.directory import StockDirectoryService
from app.schemas.stock import (
    StockHistoryResponseSchema,
    MarketOverviewResponseSchema,
    MarketMoversResponseSchema,
    SectorOverviewResponseSchema,
    StockDirectorySearchResponseSchema,
    StockBatchQuotesResponseSchema,
)

router = APIRouter(
    prefix="/api/v1/stocks",
    tags=["Stocks"],
)

provider = YahooFinanceProvider()
market_data_service = MarketDataService(provider)
movers_service = MarketMoversService()
sector_service = SectorService()
directory_service = StockDirectoryService()


class BatchSymbolsPayload(BaseModel):
    symbols: List[str]


@router.get("/market-overview", response_model=MarketOverviewResponseSchema)
def get_market_overview():
    """Return the latest live data for major Indian market indices (NIFTY 50, SENSEX, BANK NIFTY)."""
    indices = [
        {"name": "NIFTY 50", "symbol": "^NSEI", "exchange": "NSE"},
        {"name": "SENSEX", "symbol": "^BSESN", "exchange": "BSE"},
        {"name": "BANK NIFTY", "symbol": "^NSEBANK", "exchange": "NSE"},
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
            change_percent = (change / open_price) * 100 if open_price != 0 else 0.0

            results.append({
                "name": index["name"],
                "symbol": index["symbol"],
                "exchange": index["exchange"],
                "price": round(current_price, 2),
                "change": round(change, 2),
                "changePercent": round(change_percent, 2),
                "status": "available",
            })
        except Exception as error:
            results.append({
                "name": index["name"],
                "symbol": index["symbol"],
                "exchange": index["exchange"],
                "price": None,
                "change": None,
                "changePercent": None,
                "status": "unavailable",
                "error": str(error),
            })

    return {"count": len(results), "indices": results}


@router.get("/market-movers", response_model=MarketMoversResponseSchema)
def get_market_movers(limit: int = 5):
    """Return top gaining and losing Indian stocks."""
    try:
        return movers_service.get_market_movers(limit=limit)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve market movers: {error}",
        ) from error


@router.get("/sectors", response_model=SectorOverviewResponseSchema)
def get_sectors():
    """Return live performance metrics for major Indian market sectoral indices."""
    try:
        return sector_service.get_sector_overview()
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve sector intelligence: {error}",
        ) from error


@router.get("/search", response_model=StockDirectorySearchResponseSchema)
def search_stocks(q: str = Query("", description="Search term for NSE ticker, company name, or sector"), limit: int = 10):
    """Autocomplete and search across Indian equity tickers."""
    try:
        return directory_service.search_stocks(query=q, limit=limit)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Stock search failed: {error}",
        ) from error


@router.post("/batch-quotes", response_model=StockBatchQuotesResponseSchema)
def get_batch_stock_quotes(payload: BatchSymbolsPayload):
    """Retrieve live price quotes and technical health scores for a list of stock symbols."""
    try:
        return directory_service.get_batch_quotes(symbols=payload.symbols)
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve batch stock quotes: {error}",
        ) from error


@router.get("/{symbol}/history", response_model=StockHistoryResponseSchema)
def get_stock_history(
    symbol: str,
    period: str = "1mo",
    interval: str = "1d",
):
    """Return historical OHLCV data for an Indian stock."""
    try:
        data = market_data_service.get_historical_data(
            symbol=symbol,
            period=period,
            interval=interval,
        )
        data = data.reset_index()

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