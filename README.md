# AlphaVision AI

> An AI-powered Indian stock market intelligence and research platform built to make market data easier to understand.

AlphaVision AI combines live Indian market data, technical analysis, stock discovery, watchlists, sector intelligence, and AI-assisted research into one clean workspace.

The goal is simple:

**Show the data → explain the data → help the user understand what it means.**

---

## ✨ Features

### 🔐 Authentication
- Firebase email/password authentication
- Sign up and login
- Logout
- Protected application routes
- Password reset

### 📊 Market Intelligence
- NIFTY 50
- SENSEX
- BANK NIFTY
- Top gainers
- Top losers
- Sector intelligence
- Live market data through Yahoo Finance

### 📈 Stock Analysis
- Search and autocomplete for 125+ Indian equities
- Historical price charts
- Timeframes:
  - 1W
  - 1M
  - 3M
  - 6M
  - 1Y
- Technical indicators:
  - SMA 20
  - SMA 50
  - EMA 20
  - RSI 14
  - MACD
  - MACD Signal
  - MACD Histogram
  - Volatility
  - Cumulative Return
- Technical Signal Score
- Human-readable technical explanations

### ⭐ Watchlist
- Add and remove stocks
- Track live prices
- Track daily price movement
- Technical health scores
- Quick access to stock analysis
- Quick access to AI research

### 🤖 AI Research
- Stock research queries
- Multi-factor market analysis
- Executive thesis
- Key drivers
- Bull and bear scenarios
- Risk factors
- Follow-up research questions

### 🏢 Sector Intelligence
Tracks major NSE sectoral indices including:
- Banking
- IT
- Auto
- Pharma
- FMCG
- Energy
- Metal
- Infrastructure

---

## 🖥️ Application

### Overview

The main workspace provides a quick view of:

- Indian market benchmarks
- Watchlist snapshot
- Market movers
- Stock search
- AI research shortcuts

### Markets

Explore:

- Major Indian indices
- Top gainers
- Top losers
- Sector performance

### Stock Analysis

Search a stock and explore:

- Current market data
- Historical performance
- Technical indicators
- Signal explanations
- AI research entry points

### Watchlist

Keep track of stocks that matter to you and quickly jump into their analysis.

### AI Insights

Use structured market context to understand a stock's current technical setup and research important signals.

---

## 🏗️ Architecture

```text
                    ┌─────────────────────┐
                    │      React UI       │
                    │   TypeScript/Vite   │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │   Frontend Services │
                    │    API Clients      │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │      FastAPI        │
                    │      Backend        │
                    └──────────┬──────────┘
                               │
             ┌─────────────────┼─────────────────┐
             ▼                 ▼                 ▼
     ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
     │ Market Data  │  │   Technical  │  │ AI Research  │
     │   Services   │  │   Analysis   │  │    Engine    │
     └──────┬───────┘  └──────┬───────┘  └──────────────┘
            │                 │
            └────────┬────────┘
                     ▼
             ┌──────────────┐
             │ Yahoo Finance│
             │  / yfinance  │
             └──────────────┘
