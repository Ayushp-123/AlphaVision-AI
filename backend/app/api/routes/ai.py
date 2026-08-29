"""API Router for AI Research and Market Intelligence."""

from fastapi import APIRouter, HTTPException, Query
from app.ai.service import AIResearchService
from app.schemas.ai import (
    AIResearchQuerySchema,
    AIResearchReportSchema,
    SuggestedPromptsResponseSchema,
)

router = APIRouter(
    prefix="/api/v1/ai",
    tags=["AI Insights"],
)

ai_service = AIResearchService()


@router.post("/query", response_model=AIResearchReportSchema)
def submit_ai_query(payload: AIResearchQuerySchema):
    """
    Process natural language market research query for Indian equities.

    Examples:
    - "Why is Reliance showing positive momentum?"
    - "What does RSI 14 tell me about a stock?"
    - "Analyze TCS price action and MACD crossover"
    """
    try:
        trimmed = payload.question.strip()
        if not trimmed:
            raise HTTPException(status_code=400, detail="Query cannot be empty.")

        report = ai_service.query(
            question=trimmed,
            symbol=payload.symbol,
            timeframe=payload.timeframe or "1y",
        )
        return report
    except HTTPException:
        raise
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI research report: {error}",
        ) from error


@router.get("/suggested-prompts", response_model=SuggestedPromptsResponseSchema)
def get_suggested_prompts():
    """Return curated suggested prompts for research explorations."""
    try:
        prompts = ai_service.get_suggested_prompts()
        return {"prompts": prompts}
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to retrieve suggested prompts: {error}",
        ) from error


@router.get("/quick-analysis/{symbol}", response_model=AIResearchReportSchema)
def get_quick_stock_analysis(symbol: str):
    """Instant AI deep dive synthesis for a specific Indian stock ticker."""
    try:
        report = ai_service.quick_stock_deep_dive(symbol)
        return report
    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate quick stock synthesis: {error}",
        ) from error
