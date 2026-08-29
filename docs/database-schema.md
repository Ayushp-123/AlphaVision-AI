# AlphaVision AI — Data Models & Storage Schema

## 1. Overview

AlphaVision AI utilizes a hybrid data model:
- **Real-Time Analytical Engine (In-Memory / Stateless)**: Fast retrieval, vectorized indicator mathematics, and AI synthesis without database latency.
- **Client-Side Persistence (`localStorage` & Auth Context)**: User watchlists, active preferences, and session research histories.
- **Identity & Authentication Storage (Firebase Auth)**: Secure user accounts and token verification.

---

## 2. Client-Side Persistence Schemas (`localStorage`)

### 2.1 Watchlist Schema (`alphavision_watchlist`)
- **Storage Key**: `alphavision_watchlist`
- **Format**: JSON Array of serialized NSE Ticker strings.
```json
[
  "RELIANCE.NS",
  "TCS.NS",
  "INFY.NS",
  "HDFCBANK.NS"
]
```

### 2.2 User Session State
- Managed via `AuthContext.tsx` and Firebase Auth state observer:
```typescript
interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  plan: "Free" | "Pro";
  defaultExchange: "NSE" | "BSE";
  defaultCurrency: "INR";
}
```

---

## 3. Backend Pydantic Data Models

### 3.1 Stock Data Models (`app.schemas.stock`)
```python
class StockDataPointSchema(BaseModel):
    Date: str
    Open: float
    High: float
    Low: float
    Close: float
    Volume: float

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
```

### 3.2 Technical Analysis Models (`app.schemas.analysis`)
```python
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
```

### 3.3 AI Research Intelligence Models (`app.schemas.ai`)
```python
class KeyDriverItemSchema(BaseModel):
    title: str
    description: str
    impact: str  # bullish | bearish | warning | neutral

class ScenarioOutcomeSchema(BaseModel):
    title: str
    triggerCondition: str
    targetArea: str
    probability: str  # High | Medium | Moderate | Low

class AIResearchReportSchema(BaseModel):
    query: str
    symbol: Optional[str] = None
    companyName: Optional[str] = None
    category: str
    sentiment: str
    confidenceScore: int
    executiveThesis: str
    detailedAnalysis: str
    keyDrivers: List[KeyDriverItemSchema]
    bullScenario: ScenarioOutcomeSchema
    bearScenario: ScenarioOutcomeSchema
    riskFactors: List[str]
    technicalSummary: Optional[dict] = None
    suggestedFollowUps: List[str]
```
