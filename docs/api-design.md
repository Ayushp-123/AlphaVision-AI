# AlphaVision AI — REST API Design Specification

## Base URL
```text
http://127.0.0.1:8000/api/v1
```

---

## 1. Market Data Endpoints (`/api/v1/stocks`)

### 1.1 Market Overview
- **Endpoint**: `GET /api/v1/stocks/market-overview`
- **Description**: Returns live pricing, day change, and percentage changes for major Indian market indices (`NIFTY 50`, `SENSEX`, `BANK NIFTY`).
- **Response `200 OK`**:
```json
{
  "count": 3,
  "indices": [
    {
      "name": "NIFTY 50",
      "symbol": "^NSEI",
      "exchange": "NSE",
      "price": 24850.30,
      "change": 142.15,
      "changePercent": 0.58,
      "status": "available"
    },
    {
      "name": "SENSEX",
      "symbol": "^BSESN",
      "exchange": "BSE",
      "price": 81520.45,
      "change": 480.20,
      "changePercent": 0.59,
      "status": "available"
    },
    {
      "name": "BANK NIFTY",
      "symbol": "^NSEBANK",
      "exchange": "NSE",
      "price": 51240.10,
      "change": 290.40,
      "changePercent": 0.57,
      "status": "available"
    }
  ]
}
```

---

### 1.2 Market Movers
- **Endpoint**: `GET /api/v1/stocks/market-movers?limit=5`
- **Description**: Returns the top gaining and top losing Indian stocks.
- **Parameters**:
  - `limit` *(integer, optional, default: 5)*: Number of gainers/losers to return.
- **Response `200 OK`**:
```json
{
  "gainers": [
    {
      "symbol": "TATAMOTORS.NS",
      "name": "Tata Motors Ltd.",
      "price": 985.40,
      "change": 32.10,
      "changePercent": 3.37
    }
  ],
  "losers": [
    {
      "symbol": "INFY.NS",
      "name": "Infosys Ltd.",
      "price": 1780.20,
      "change": -24.50,
      "changePercent": -1.36
    }
  ]
}
```

---

### 1.3 Sector Intelligence
- **Endpoint**: `GET /api/v1/stocks/sectors`
- **Description**: Returns live performance metrics and top constituent tickers for 8 key NSE Sectoral Indices.
- **Response `200 OK`**:
```json
{
  "count": 8,
  "sectors": [
    {
      "name": "NIFTY BANK",
      "symbol": "^NSEBANK",
      "sector": "Banking & Financials",
      "price": 51240.10,
      "change": 290.40,
      "changePercent": 0.57,
      "status": "available",
      "topStocks": ["HDFCBANK.NS", "ICICIBANK.NS", "SBIN.NS"]
    }
  ]
}
```

---

### 1.4 Stock Search & Autocomplete
- **Endpoint**: `GET /api/v1/stocks/search?q=RELIANCE&limit=10`
- **Description**: Searches across 100+ Indian equities by ticker, company name, or sector.
- **Parameters**:
  - `q` *(string, optional)*: Search query.
  - `limit` *(integer, optional, default: 10)*: Maximum number of results.
- **Response `200 OK`**:
```json
{
  "count": 1,
  "results": [
    {
      "symbol": "RELIANCE.NS",
      "name": "Reliance Industries Ltd.",
      "sector": "Energy & Retail",
      "exchange": "NSE",
      "isPopular": true
    }
  ]
}
```

---

### 1.5 Batch Quotes
- **Endpoint**: `POST /api/v1/stocks/batch-quotes`
- **Description**: Returns live prices, % changes, and composite technical scores for a list of watchlist symbols.
- **Request Body**:
```json
{
  "symbols": ["RELIANCE.NS", "TCS.NS", "INFY.NS"]
}
```
- **Response `200 OK`**:
```json
{
  "count": 3,
  "quotes": [
    {
      "symbol": "RELIANCE.NS",
      "name": "Reliance Industries Ltd.",
      "price": 1329.00,
      "previousClose": 1323.85,
      "change": 5.15,
      "changePercent": 0.39,
      "volume": 7240100.0,
      "technicalScore": 78,
      "status": "available"
    }
  ]
}
```

---

### 1.6 Stock History
- **Endpoint**: `GET /api/v1/stocks/{symbol}/history?period=1mo&interval=1d`
- **Description**: Returns historical OHLCV data points for charting.
- **Parameters**:
  - `symbol` *(string, required)*: NSE Ticker symbol (e.g. `RELIANCE.NS`).
  - `period` *(string, optional, default: `1mo`)*: Lookback period (`5d`, `1mo`, `3mo`, `6mo`, `1y`).
  - `interval` *(string, optional, default: `1d`)*: Data sampling interval (`1d`, `1wk`).

---

## 2. Technical Analysis Endpoints (`/api/v1/stocks/{symbol}/analysis`)

- **Endpoint**: `GET /api/v1/stocks/{symbol}/analysis?period=1y&interval=1d`
- **Description**: Calculates mathematical indicators (SMA 20, SMA 50, EMA 20, RSI 14, MACD, MACD Signal, MACD Histogram, 20D Volatility, Cumulative Return).
- **Response `200 OK`**:
```json
{
  "symbol": "RELIANCE.NS",
  "period": "1y",
  "interval": "1d",
  "latest": {
    "close": 1329.00,
    "sma_20": 1318.45,
    "sma_50": 1295.60,
    "ema_20": 1322.10,
    "rsi_14": 65.67,
    "macd": 5.77,
    "macd_signal": 3.82,
    "macd_histogram": 1.95,
    "volatility_20": 0.2139,
    "cumulative_return": 0.1840
  }
}
```

---

## 3. AI Research Intelligence Endpoints (`/api/v1/ai`)

### 3.1 AI Research Query
- **Endpoint**: `POST /api/v1/ai/query`
- **Description**: Processes natural language questions and synthesizes multi-factor market intelligence.
- **Request Body**:
```json
{
  "question": "Why is Reliance showing positive momentum?",
  "symbol": "RELIANCE.NS",
  "timeframe": "1y"
}
```
- **Response `200 OK`**:
```json
{
  "query": "Why is Reliance showing positive momentum?",
  "symbol": "RELIANCE.NS",
  "companyName": "Reliance Industries Ltd.",
  "category": "stock_deep_dive",
  "sentiment": "Bullish",
  "confidenceScore": 88,
  "executiveThesis": "Reliance Industries Ltd. (RELIANCE.NS) is currently demonstrating robust upward momentum...",
  "detailedAnalysis": "### Technical Structure & Price Action...",
  "keyDrivers": [
    {
      "title": "Moving Average Alignment",
      "description": "Price is ₹1,329.00 vs SMA 20 (₹1,318.45) and SMA 50 (₹1,295.60)...",
      "impact": "bullish"
    }
  ],
  "bullScenario": {
    "title": "Momentum Expansion & Resistance Test",
    "triggerCondition": "Sustained daily close holding firmly above ₹1,342.29...",
    "targetArea": "₹1,382.16 (near upper resistance zone)",
    "probability": "High"
  },
  "bearScenario": {
    "title": "Mean Reversion & Support Retest",
    "triggerCondition": "Loss of the key support at ₹1,302.42...",
    "targetArea": "₹1,295.60 (50-day SMA)",
    "probability": "Moderate"
  },
  "riskFactors": [
    "Volatility Risk: 20-day annualized volatility is 21.4%...",
    "Overhead / Support Levels: Key inflection pivot is at ₹1,318.45..."
  ],
  "suggestedFollowUps": [
    "How does Reliance Industries's technical score compare with peers in Energy & Retail?",
    "What is the significance of the ₹1,295.60 50-day SMA?"
  ]
}
```

---

### 3.2 Suggested Prompts
- **Endpoint**: `GET /api/v1/ai/suggested-prompts`
- **Description**: Returns curated research prompt templates across stock analysis, indicators, and market trends.

---

### 3.3 Quick Stock AI Synthesis
- **Endpoint**: `GET /api/v1/ai/quick-analysis/{symbol}`
- **Description**: Generates an instant AI deep dive for any specified NSE ticker symbol.
