"""Pydantic models for AI Research Intelligence."""

from typing import List, Optional
from pydantic import BaseModel, Field


class AIResearchQuerySchema(BaseModel):
    question: str
    symbol: Optional[str] = None
    timeframe: Optional[str] = "1y"


class KeyDriverItemSchema(BaseModel):
    title: str
    description: str
    impact: str = "bullish"  # bullish | bearish | neutral | warning


class ScenarioOutcomeSchema(BaseModel):
    title: str
    triggerCondition: str
    targetArea: str
    probability: str  # High | Medium | Moderate | Low


class AIResearchReportSchema(BaseModel):
    query: str
    symbol: Optional[str] = None
    companyName: Optional[str] = None
    category: str  # stock_deep_dive | indicator_explainer | sector_analysis | general_market
    sentiment: str  # Bullish | Cautiously Optimistic | Neutral | Bearish
    confidenceScore: int = Field(ge=0, le=100)
    executiveThesis: str
    detailedAnalysis: str
    keyDrivers: List[KeyDriverItemSchema]
    bullScenario: ScenarioOutcomeSchema
    bearScenario: ScenarioOutcomeSchema
    riskFactors: List[str]
    technicalSummary: Optional[dict] = None
    suggestedFollowUps: List[str]


class SuggestedPromptItemSchema(BaseModel):
    id: str
    category: str
    label: str
    prompt: str
    ticker: Optional[str] = None


class SuggestedPromptsResponseSchema(BaseModel):
    prompts: List[SuggestedPromptItemSchema]
