"""Application configuration settings for AlphaVision AI."""

from typing import List
from pydantic import BaseModel


class Settings(BaseModel):
    PROJECT_NAME: str = "AlphaVision AI"
    DESCRIPTION: str = "AI-Powered Indian Stock Market Intelligence & Research Platform"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # CORS settings
    CORS_ORIGINS: List[str] = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ]

    # Indian Market Indices
    DEFAULT_INDICES: List[dict] = [
        {"name": "NIFTY 50", "symbol": "^NSEI", "exchange": "NSE"},
        {"name": "SENSEX", "symbol": "^BSESN", "exchange": "BSE"},
        {"name": "BANK NIFTY", "symbol": "^NSEBANK", "exchange": "NSE"},
    ]


settings = Settings()
