"""AI Research Service orchestrating queries and prompt intelligence."""

from typing import List, Dict, Any, Optional
from app.ai.engine import AIResearchEngine


SUGGESTED_PROMPTS = [
    {
        "id": "rel-momentum",
        "category": "Stock Analysis",
        "label": "Reliance Momentum",
        "prompt": "Why is Reliance showing positive momentum and what is its technical setup?",
        "ticker": "RELIANCE.NS",
    },
    {
        "id": "tcs-macd",
        "category": "Stock Analysis",
        "label": "TCS Trend & MACD",
        "prompt": "Analyze TCS price action, MACD crossover signals and key moving average levels.",
        "ticker": "TCS.NS",
    },
    {
        "id": "hdfc-support",
        "category": "Stock Analysis",
        "label": "HDFC Bank Setup",
        "prompt": "Evaluate HDFC Bank technical health, 50-day SMA support and RSI momentum.",
        "ticker": "HDFCBANK.NS",
    },
    {
        "id": "infy-indicators",
        "category": "Stock Analysis",
        "label": "Infosys Technicals",
        "prompt": "What does technical analysis indicate about Infosys (INFY) current trend?",
        "ticker": "INFY.NS",
    },
    {
        "id": "rsi-explained",
        "category": "Education",
        "label": "Explain RSI Indicator",
        "prompt": "What does RSI 14 tell me about a stock and how should I interpret overbought levels?",
        "ticker": None,
    },
    {
        "id": "moving-averages",
        "category": "Education",
        "label": "SMA 20 vs SMA 50",
        "prompt": "How do 20-day and 50-day moving averages help identify trends in Indian equities?",
        "ticker": None,
    },
    {
        "id": "market-sectors",
        "category": "Market Trends",
        "label": "Indian Sector Trends",
        "prompt": "What are the major sector dynamics currently driving the Indian equity markets?",
        "ticker": None,
    },
]


class AIResearchService:
    """Service providing AI market analysis, research prompt recommendations, and stock deep dives."""

    def __init__(self):
        self.engine = AIResearchEngine()

    def query(self, question: str, symbol: Optional[str] = None, timeframe: str = "1y") -> Dict[str, Any]:
        return self.engine.process_research_query(
            query=question,
            symbol=symbol,
            timeframe=timeframe,
        )

    def get_suggested_prompts(self) -> List[Dict[str, Any]]:
        return SUGGESTED_PROMPTS

    def quick_stock_deep_dive(self, symbol: str) -> Dict[str, Any]:
        sym = symbol.upper()
        if not (sym.endswith(".NS") or sym.endswith(".BO") or sym.startswith("^")):
            sym = f"{sym}.NS"
        return self.engine.analyze_stock_query(
            query=f"Provide comprehensive AI technical & fundamental synthesis for {sym}",
            symbol=sym,
        )
