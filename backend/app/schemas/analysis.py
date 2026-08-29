"""Pydantic models for Technical Analysis."""

from typing import Optional
from pydantic import BaseModel


class TechnicalLatestMetricsSchema(BaseModel):
    close: float
    sma_20: float
    sma_50: float
    ema_20: float
    rsi_14: float
    macd: float
    macd_signal: float
    macd_histogram: float
    volatility_20: float
    cumulative_return: float


class StockAnalysisResponseSchema(BaseModel):
    symbol: str
    period: str
    interval: str
    latest: TechnicalLatestMetricsSchema
