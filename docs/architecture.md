# AlphaVision AI — System Architecture

## 1. System Overview

**AlphaVision AI** is an AI-powered Indian Stock Market Intelligence and Investment Research platform. It bridges raw financial market data and actionable investor understanding through multi-timeframe indicator modeling, deterministic reasoning, and NLP synthesis.

```mermaid
graph TD
    User([User Browser]) <--> Frontend[React + TypeScript Frontend / Vite]
    Frontend <--> Auth[Firebase Authentication]
    Frontend <--> Backend[FastAPI Backend Engine / Python 3.12]
    Backend <--> YF[Yahoo Finance Market Data Provider]
    Backend <--> AI[AlphaVision AI Reasoning Engine]
    Backend <--> Tech[Technical Indicator Analytics Core]
    Backend <--> Sectors[Sector Intelligence Service]
    Backend <--> Directory[NSE Stock Directory & Batch Service]
```

---

## 2. Frontend Architecture (React 19 + TypeScript + Vite)

The frontend is structured into modular layers adhering to clean component separation, state synchronization, and reactive layouts.

### Directory Layout
- **`src/pages/`**:
  - `LandingPage.tsx`: High-conversion product overview, hero chart preview, workflow explanation.
  - `StockDashboard.tsx`: Interactive price chart (Recharts), technical indicator breakdown, composite signal score (0-100), quick autocomplete search, and instant AI jump.
  - `MarketsPage.tsx`: Live Indian benchmark indices (`NIFTY 50`, `SENSEX`, `BANK NIFTY`), market movers (Top 5 Gainers & Losers), and 8 live Sectoral Indices.
  - `AIInsightsPage.tsx`: Interactive AI research workstation with NLP prompt synthesis, quick stock deep dive, key driver cards, scenario planning (Bull vs Bear), risk factors, and session query history.
  - `WatchlistPage.tsx`: Real-time stock monitor with batch quote updates, technical health scorecards, search autocomplete, and instant AI research links.
  - `LoginPage.tsx` / `SignupPage.tsx` / `SettingsPage.tsx`: User authentication and preference management.
- **`src/components/`**:
  - `layout/`: `Sidebar.tsx`, `AppLayout.tsx`.
  - `stocks/`: `StockChart.tsx`, `StockHeader.tsx`, `TechnicalAnalysis.tsx`, `StockSummary.tsx`.
  - `auth/`: `ProtectedRoute.tsx`.
- **`src/services/`**:
  - `stockService.ts`: REST API client for stock history, analysis, indices, movers, sectors, search, and batch quotes.
  - `aiService.ts`: Client for AI queries, prompt suggestions, and quick stock deep dives.
- **`src/utils/`**:
  - `technicalExplanations.ts`: Indicator interpretation rules (SHOW → EXPLAIN → WHY IT MATTERS) and deterministic composite signal scoring.

---

## 3. Backend Architecture (FastAPI + Pydantic + Pandas)

The backend provides high-performance asynchronous and vectorized endpoints for real-time market data extraction, technical indicator mathematics, and AI research synthesis.

### Directory Layout
- **`app/main.py`**: Application factory, CORS middleware, health check endpoints, and router registration.
- **`app/core/config.py`**: Settings, environment variables, default Indian indices, CORS origins.
- **`app/schemas/`**:
  - `stock.py`: Typed Pydantic models for market data, indices, movers, sectors, and batch quotes.
  - `analysis.py`: Typed models for technical indicators and metrics.
  - `ai.py`: Typed models for AI research queries, reports, drivers, and scenarios.
- **`app/services/`**:
  - `market_data/provider.py`: Yahoo Finance provider fetching raw OHLCV frames.
  - `market_data/service.py`: Normalization, validation, and multi-index sanitization.
  - `market_data/movers.py`: Real-time top gainers and losers scanner across Indian large caps.
  - `market_data/sectors.py`: Real-time NSE sectoral indices engine (`NIFTY BANK`, `NIFTY IT`, `NIFTY AUTO`, `NIFTY PHARMA`, `NIFTY FMCG`, `NIFTY ENERGY`, `NIFTY METAL`, `NIFTY INFRA`).
  - `market_data/directory.py`: 100+ top Indian stocks directory with fuzzy search and batch quote processing.
  - `analysis/technical.py`: Vectorized indicator computation using Pandas (SMA 20/50, EMA 20, RSI 14, MACD 12/26/9, annualized volatility, cumulative returns).
- **`app/ai/`**:
  - `engine.py`: Natural language query classification, multi-factor market data extraction, scenario generation, and deterministic AI synthesis.
  - `service.py`: High-level orchestration for research queries, suggested prompts, and stock deep dives.
- **`app/api/routes/`**:
  - `stocks.py`: Endpoints for history, market overview, movers, sectors, search, and batch quotes.
  - `analysis.py`: Endpoints for technical indicator metrics.
  - `ai.py`: Endpoints for NLP research queries, suggested prompt templates, and quick stock synthesis.

---

## 4. Technical Analysis & Composite Score Formulation

AlphaVision AI calculates a deterministic **Technical Signal Score (0-100)** to provide evidence-based momentum synthesis:

1. **RSI-14 Momentum (0-35 points)**:
   - 50 to 70: $17.5 + \left(\frac{\text{RSI} - 50}{20}\right) \times 17.5$
   - \> 70 (Overbought momentum): 32 pts (or 26 pts if > 80)
   - 30 to 50: $5.0 + \left(\frac{\text{RSI} - 30}{20}\right) \times 12.5$
   - < 30 (Oversold): 8 pts
2. **MACD Alignment (0-35 points)**:
   - Bullish Crossover & Above Zero: 35 pts
   - Bullish Crossover & Below Zero: 24 pts
   - Bearish Crossover & Above Zero: 16 pts
   - Bearish Crossover & Below Zero: 6 pts
3. **Trend Alignment (0-30 points)**:
   - Price $\ge$ SMA 20: +15 pts
   - SMA 20 $\ge$ SMA 50: +15 pts

---

## 5. Security & Authentication

- **Authentication**: Firebase Authentication (Email/Password) with secure client SDK tokens.
- **Access Control**: React Router `ProtectedRoute` boundary safeguarding workspace views.
- **Backend CORS**: Explicit whitelist matching authorized local and production origins.
- **Error Handling**: Standardized HTTP exceptions with user-friendly error payloads.
