# AlphaVision AI ✦

> **AI-Powered Indian Stock Market Intelligence and Investment Research Platform.**

AlphaVision AI combines real-time Indian equity data (NSE/BSE), vectorized technical analysis, sector intelligence, and an evidence-based multi-factor AI research reasoning engine into one modern workspace.

---

## 🌟 Key Features

- **✦ Multi-Factor AI Research Workstation**: Ask natural language market questions or trigger instant AI stock deep dives to receive structured thesis, technical catalysts, Bull/Bear scenarios, and risk assessments.
- **📈 Comprehensive Technical Analytics**: Vectorized calculation of RSI 14, MACD (12, 26, 9), SMA 20/50, EMA 20, 20-Day Annualized Volatility, and Cumulative Returns.
- **🎯 Deterministic Technical Signal Score (0-100)**: Quantitative composite score evaluating momentum convergence, trend alignment, and oscillator strength.
- **▥ Live Sector Intelligence**: Real-time tracking of 8 primary NSE Sectoral Indices (`NIFTY BANK`, `NIFTY IT`, `NIFTY AUTO`, `NIFTY PHARMA`, `NIFTY FMCG`, `NIFTY ENERGY`, `NIFTY METAL`, `NIFTY INFRA`).
- **☆ Live Watchlist Monitor**: Track personal portfolios with batch real-time price quotes, percentage moves, and technical health scorecards.
- **⌕ Smart NSE Autocomplete**: Instant search across 100+ top Indian equities with sector tagging.
- **🔒 Secure Authentication**: Integrated Firebase Authentication with protected application boundaries.

---

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Recharts, Framer Motion, Vanilla CSS Design System (`DM Sans` + `Manrope`).
- **Backend**: FastAPI, Python 3.12, Pydantic v2, Pandas, NumPy, Yahoo Finance (`yfinance`), Uvicorn.
- **Authentication**: Firebase Auth.

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- Python (v3.11+)

### 2. Backend Setup
```bash
cd backend
python -m venv .venv
# On Windows:
.\.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend API docs available at: `http://localhost:8000/docs`

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Frontend application accessible at: `http://localhost:5173`

---

## 🧪 Testing & Verification

### Run Backend Unit & Integration Tests:
```powershell
cd backend
.\.venv\Scripts\python.exe -m unittest discover -s tests
```

### Run Frontend Production Build Check:
```bash
cd frontend
npm run build
```

### Run End-to-End Runtime Verification:
```powershell
cd backend
.\.venv\Scripts\python.exe verify_runtime.py
```

---

## 📁 Project Structure

```text
AlphaVision-AI/
├── backend/
│   ├── app/
│   │   ├── ai/                → AI Research Engine & Service
│   │   ├── api/routes/        → Stocks, Analysis, & AI Endpoints
│   │   ├── core/              → App Settings & Configuration
│   │   ├── schemas/           → Pydantic Data Models
│   │   ├── services/          → Market Data, Movers, Sectors, Directory
│   │   └── main.py            → FastAPI App Entry Point
│   ├── tests/                 → Automated Unit & Endpoint Tests
│   ├── requirements.txt       → Python Dependencies
│   └── verify_runtime.py      → Live Runtime Verification Script
├── frontend/
│   ├── src/
│   │   ├── components/        → Reusable UI & Stock Components
│   │   ├── config/            → Environment & Firebase Config
│   │   ├── context/           → Auth Context Provider
│   │   ├── pages/             → AI Insights, Dashboard, Markets, Watchlist
│   │   ├── services/          → API & AI Client Services
│   │   ├── types/             → TypeScript Type Definitions
│   │   ├── utils/             → Technical Indicator Explanations & Scoring
│   │   └── index.css          → Rich Modern Design System
│   └── package.json
└── docs/
    ├── architecture.md        → System Architecture & Component Design
    ├── api-design.md          → REST API Reference & JSON Payloads
    ├── database-schema.md     → Persistence & Data Models
    └── development-roadmap.md → Milestones & Future Roadmap
```

---

## ⚖️ Disclaimer

*AlphaVision AI is an educational and analytical research tool. It does not constitute financial advisory services or guaranteed investment recommendations.*