"""Pydantic models for Stock and Market Data."""

from typing import List, Optional
from pydantic import BaseModel, Field


class StockDataPointSchema(BaseModel):
    Date: str
    Open: float
    High: float
    Low: float
    Close: float
    Volume: float


class StockHistoryResponseSchema(BaseModel):
    symbol: str
    period: str
    interval: str
    count: int
    data: List[dict]


class MarketIndexItemSchema(BaseModel):
    name: str
    symbol: str
    exchange: str
    price: Optional[float] = None
    change: Optional[float] = None
    changePercent: Optional[float] = None
    status: str
    error: Optional[str] = None


class MarketOverviewResponseSchema(BaseModel):
    count: int
    indices: List[MarketIndexItemSchema]


class MarketMoverItemSchema(BaseModel):
    symbol: str
    name: str
    price: float
    change: float
    changePercent: float


class MarketMoversResponseSchema(BaseModel):
    gainers: List[MarketMoverItemSchema]
    losers: List[MarketMoverItemSchema]


class SectorIndexItemSchema(BaseModel):
    name: str
    symbol: str
    sector: str
    price: Optional[float] = None
    change: Optional[float] = None
    changePercent: Optional[float] = None
    status: str
    topStocks: List[str] = Field(default_factory=list)


class SectorOverviewResponseSchema(BaseModel):
    count: int
    sectors: List[SectorIndexItemSchema]


class StockDirectoryItemSchema(BaseModel):
    symbol: str
    name: str
    sector: str
    exchange: str = "NSE"
    isPopular: bool = False


class StockDirectorySearchResponseSchema(BaseModel):
    count: int
    results: List[StockDirectoryItemSchema]


class StockBatchQuoteItemSchema(BaseModel):
    symbol: str
    name: str
    price: Optional[float] = None
    previousClose: Optional[float] = None
    change: Optional[float] = None
    changePercent: Optional[float] = None
    volume: Optional[float] = None
    technicalScore: Optional[int] = None
    status: str


class StockBatchQuotesResponseSchema(BaseModel):
    count: int
    quotes: List[StockBatchQuoteItemSchema]
