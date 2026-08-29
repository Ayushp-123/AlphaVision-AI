"""AI Market Research & Reasoning Engine tailored for Indian Equities."""

import re
from typing import Dict, Any, Optional, List, Tuple
import pandas as pd
import yfinance as yf

from app.services.analysis.technical import calculate_technical_indicators
from app.services.market_data.directory import INDIAN_EQUITIES_DIRECTORY, SYMBOL_LOOKUP


# Pre-mapped common name keywords to NSE tickers
COMPANY_KEYWORD_MAP = {
    "RELIANCE": "RELIANCE.NS",
    "RIL": "RELIANCE.NS",
    "TCS": "TCS.NS",
    "TATA CONSULTANCY": "TCS.NS",
    "INFY": "INFY.NS",
    "INFOSYS": "INFY.NS",
    "HDFC": "HDFCBANK.NS",
    "HDFCBANK": "HDFCBANK.NS",
    "ICICI": "ICICIBANK.NS",
    "ICICIBANK": "ICICIBANK.NS",
    "SBI": "SBIN.NS",
    "SBIN": "SBIN.NS",
    "STATE BANK": "SBIN.NS",
    "AIRTEL": "BHARTIARTL.NS",
    "BHARTI": "BHARTIARTL.NS",
    "BHARTIARTL": "BHARTIARTL.NS",
    "ITC": "ITC.NS",
    "HUL": "HINDUNILVR.NS",
    "HINDUSTAN UNILEVER": "HINDUNILVR.NS",
    "L&T": "LT.NS",
    "LT": "LT.NS",
    "LARSEN": "LT.NS",
    "TATA MOTORS": "TATAMOTORS.NS",
    "TATAMOTORS": "TATAMOTORS.NS",
    "MARUTI": "MARUTI.NS",
    "SUN PHARMA": "SUNPHARMA.NS",
    "SUNPHARMA": "SUNPHARMA.NS",
    "BAJAJ FINANCE": "BAJFINANCE.NS",
    "BAJFINANCE": "BAJFINANCE.NS",
    "TITAN": "TITAN.NS",
    "ADANI": "ADANIENT.NS",
    "ADANI ENTERPRISES": "ADANIENT.NS",
    "WIPRO": "WIPRO.NS",
    "TATA STEEL": "TATASTEEL.NS",
    "TATASTEEL": "TATASTEEL.NS",
    "ZOMATO": "ZOMATO.NS",
    "JIO": "JIOFIN.NS",
    "JIO FINANCIAL": "JIOFIN.NS",
    "HAL": "HAL.NS",
    "BEL": "BEL.NS",
    "NIFTY": "^NSEI",
    "NIFTY 50": "^NSEI",
    "SENSEX": "^BSESN",
    "BANK NIFTY": "^NSEBANK",
}


class AIResearchEngine:
    """Intelligent multi-factor market research & reasoning engine."""

    def extract_symbol_from_query(self, query: str, explicit_symbol: Optional[str] = None) -> Optional[str]:
        if explicit_symbol:
            sym = explicit_symbol.strip().upper()
            if sym.endswith(".NS") or sym.endswith(".BO") or sym.startswith("^"):
                return sym
            return f"{sym}.NS"

        upper_query = query.upper()
        # Look for direct keyword match
        for kw, sym in COMPANY_KEYWORD_MAP.items():
            pattern = rf"\b{re.escape(kw)}\b"
            if re.search(pattern, upper_query):
                return sym

        # Look for direct .NS ticker mentions
        match = re.search(r"\b([A-Z0-9\-]+)\.NS\b", upper_query)
        if match:
            return match.group(0)

        # Check if any known directory stock name is mentioned
        for stock in INDIAN_EQUITIES_DIRECTORY:
            clean_sym = stock["symbol"].replace(".NS", "")
            if clean_sym in upper_query.split():
                return stock["symbol"]

        return None

    def classify_query_category(self, query: str, symbol: Optional[str]) -> str:
        q = query.lower()
        if symbol and not symbol.startswith("^"):
            return "stock_deep_dive"
        if any(term in q for term in ["rsi", "macd", "sma", "ema", "moving average", "indicator", "bollinger", "volatility", "stochastic"]):
            return "indicator_explainer"
        if any(term in q for term in ["sector", "banking", "it sector", "auto sector", "pharma", "fmcg", "energy sector", "metal sector"]):
            return "sector_analysis"
        return "general_market"

    def fetch_stock_technical_context(self, symbol: str) -> Tuple[Optional[Dict[str, Any]], Optional[str]]:
        try:
            data = yf.download(
                symbol,
                period="1y",
                interval="1d",
                auto_adjust=False,
                progress=False,
            )
            if data.empty:
                return None, f"No historical market data returned for {symbol}."

            analyzed = calculate_technical_indicators(data)
            analyzed = analyzed.dropna(subset=["SMA_20", "SMA_50", "RSI_14", "MACD", "MACD_Signal", "Volatility_20"])
            if analyzed.empty:
                return None, f"Insufficient historical data to compute technical context for {symbol}."

            latest = analyzed.iloc[-1]
            prev = analyzed.iloc[-2] if len(analyzed) > 1 else latest

            close = float(latest["Close"])
            prev_close = float(prev["Close"])
            change = close - prev_close
            change_percent = (change / prev_close) * 100 if prev_close != 0 else 0.0

            return {
                "close": close,
                "previous_close": prev_close,
                "change": change,
                "change_percent": change_percent,
                "sma_20": float(latest["SMA_20"]),
                "sma_50": float(latest["SMA_50"]),
                "ema_20": float(latest["EMA_20"]),
                "rsi_14": float(latest["RSI_14"]),
                "macd": float(latest["MACD"]),
                "macd_signal": float(latest["MACD_Signal"]),
                "macd_histogram": float(latest["MACD_Histogram"]),
                "volatility_20": float(latest["Volatility_20"]),
                "cumulative_return": float(latest["Cumulative_Return"]),
                "high_52w": float(data["High"].max()),
                "low_52w": float(data["Low"].min()),
            }, None

        except Exception as e:
            return None, str(e)

    def analyze_stock_query(self, query: str, symbol: str) -> Dict[str, Any]:
        company_info = SYMBOL_LOOKUP.get(symbol, {"name": symbol.replace(".NS", ""), "sector": "Indian Equities"})
        company_name = company_info["name"]
        sector = company_info["sector"]

        metrics, error = self.fetch_stock_technical_context(symbol)
        if not metrics:
            return self._build_fallback_report(query, symbol, company_name, error)

        close = metrics["close"]
        sma_20 = metrics["sma_20"]
        sma_50 = metrics["sma_50"]
        rsi = metrics["rsi_14"]
        macd = metrics["macd"]
        macd_signal = metrics["macd_signal"]
        vol_pct = metrics["volatility_20"] * 100
        change_pct = metrics["change_percent"]

        # 1. Scoring & Sentiment Evaluation
        bullish_signals = 0
        total_signals = 5

        # Moving average alignment
        if close >= sma_20:
            bullish_signals += 1
        if sma_20 >= sma_50:
            bullish_signals += 1
        # Momentum RSI
        if 50 <= rsi <= 70:
            bullish_signals += 1
        elif rsi > 70:
            bullish_signals += 0.5  # Strong but overbought
        # MACD alignment
        if macd > macd_signal:
            bullish_signals += 1
        if macd > 0:
            bullish_signals += 1

        confidence = int(min(95, max(45, (bullish_signals / total_signals) * 100)))

        if bullish_signals >= 4:
            sentiment = "Bullish"
            sentiment_summary = "demonstrating robust upward momentum and confirmed technical trend alignment"
        elif bullish_signals >= 2.5:
            sentiment = "Cautiously Optimistic"
            sentiment_summary = "showing constructive short-term momentum while testing critical moving average boundaries"
        elif bullish_signals >= 1.5:
            sentiment = "Neutral"
            sentiment_summary = "consolidating within a defined trading band with balanced buy/sell forces"
        else:
            sentiment = "Bearish"
            sentiment_summary = "facing persistent selling pressure and trading below primary moving averages"

        # 2. Executive Thesis
        executive_thesis = (
            f"{company_name} ({symbol}) is currently {sentiment_summary} at ₹{close:,.2f} "
            f"({'+' if change_pct >= 0 else ''}{change_pct:.2f}% session change). "
            f"Key momentum metrics reveal RSI at {rsi:.1f} and MACD at {macd:.2f} (Signal: {macd_signal:.2f}), "
            f"while 20-day annualized volatility stands at {vol_pct:.1f}%. "
            f"Trend support from the 50-day SMA is established at ₹{sma_50:,.2f}."
        )

        # 3. Detailed Analysis
        detailed_analysis = (
            f"### Technical Structure & Price Action\n"
            f"Price action for {company_name} in the {sector} sector is trading "
            f"{'above' if close >= sma_20 else 'below'} its 20-day short-term SMA (₹{sma_20:,.2f}) and "
            f"{'above' if close >= sma_50 else 'below'} its 50-day intermediate SMA (₹{sma_50:,.2f}). "
            f"The 20-day EMA is currently positioned at ₹{metrics['ema_20']:,.2f}, serving as dynamic support/resistance.\n\n"
            f"### Momentum & Oscillator Dynamics\n"
            f"The 14-period RSI is reading {rsi:.2f}, indicating "
            f"{'overbought momentum requiring monitoring' if rsi >= 70 else 'healthy buyer accumulation above the 50 centerline' if rsi >= 50 else 'subdued buyer momentum below the 50 line' if rsi >= 30 else 'deeply oversold levels prone to mean reversion'}. "
            f"The MACD line is {'leading above' if macd > macd_signal else 'lagging below'} its 9-day Signal line, with histogram expansion at {metrics['macd_histogram']:+.2f}.\n\n"
            f"### Range & Volatility Profile\n"
            f"Over the last 52 weeks, the equity has traded between a low of ₹{metrics['low_52w']:,.2f} and a high of ₹{metrics['high_52w']:,.2f}. "
            f"Current annualized volatility of {vol_pct:.1f}% represents an "
            f"{'elevated' if vol_pct > 30 else 'orderly' if vol_pct < 20 else 'active'} risk profile typical for Indian benchmark constituents."
        )

        # 4. Key Drivers
        drivers = [
            {
                "title": "Moving Average Alignment",
                "description": f"Price is ₹{close:,.2f} vs SMA 20 (₹{sma_20:,.2f}) and SMA 50 (₹{sma_50:,.2f}). Trend is {'supportive for upside' if close >= sma_20 else 'under intermediate pressure'}.",
                "impact": "bullish" if close >= sma_20 and sma_20 >= sma_50 else ("neutral" if close >= sma_20 else "bearish"),
            },
            {
                "title": "RSI 14 Momentum Velocity",
                "description": f"RSI reading of {rsi:.1f} reflects {'strong buying volume' if rsi >= 55 else 'balanced consolidation' if rsi >= 45 else 'selling dominance'}.",
                "impact": "bullish" if 50 <= rsi <= 70 else ("warning" if rsi > 70 else "bearish"),
            },
            {
                "title": "MACD Histogram & Signal Spread",
                "description": f"MACD is {'above signal with positive histogram' if macd > macd_signal else 'below signal line, signalling momentum decay'}.",
                "impact": "bullish" if macd > macd_signal else "bearish",
            },
            {
                "title": "Sector & Volatility Context",
                "description": f"Categorized in {sector} with {vol_pct:.1f}% 20-day annualized volatility.",
                "impact": "neutral" if 15 <= vol_pct <= 28 else ("warning" if vol_pct > 28 else "bullish"),
            },
        ]

        # 5. Bull and Bear Scenarios
        target_resistance = max(close * 1.04, metrics["high_52w"] * 0.98)
        breakdown_support = min(close * 0.95, sma_50)

        bull_scenario = {
            "title": "Momentum Expansion & Resistance Test",
            "triggerCondition": f"Sustained daily close holding firmly above ₹{max(sma_20, close * 1.01):,.2f} with RSI expanding above {max(55.0, rsi):.1f}.",
            "targetArea": f"₹{target_resistance:,.2f} (near upper resistance zone)",
            "probability": "High" if sentiment in ["Bullish", "Cautiously Optimistic"] else "Moderate",
        }

        bear_scenario = {
            "title": "Mean Reversion & Support Retest",
            "triggerCondition": f"Loss of the key support at ₹{min(sma_20, close * 0.98):,.2f} accompanied by MACD negative divergence.",
            "targetArea": f"₹{breakdown_support:,.2f} (50-day SMA or structural support)",
            "probability": "Moderate" if sentiment in ["Bullish", "Cautiously Optimistic"] else "High",
        }

        # 6. Risk Factors
        risk_factors = [
            f"Volatility Risk: 20-day annualized volatility is {vol_pct:.1f}%, exposing short-term positions to wider intraday swings.",
            f"Overhead / Support Levels: Key inflection pivot is at ₹{sma_20:,.2f} (20-day SMA) and ₹{sma_50:,.2f} (50-day SMA).",
            f"Broader Market Correlation: Macro shifts in Indian benchmark indices (NIFTY / SENSEX) and sector rotation in {sector} may alter near-term technical trajectories.",
        ]

        # 7. Follow-up suggestions
        follow_ups = [
            f"How does {company_name}'s technical score compare with peers in {sector}?",
            f"What is the significance of the ₹{sma_50:,.2f} 50-day SMA for {company_name}?",
            f"Explain how RSI {rsi:.1f} and MACD affect entry/exit timing for {symbol}.",
        ]

        return {
            "query": query,
            "symbol": symbol,
            "companyName": company_name,
            "category": "stock_deep_dive",
            "sentiment": sentiment,
            "confidenceScore": confidence,
            "executiveThesis": executive_thesis,
            "detailedAnalysis": detailed_analysis,
            "keyDrivers": drivers,
            "bullScenario": bull_scenario,
            "bearScenario": bear_scenario,
            "riskFactors": risk_factors,
            "technicalSummary": metrics,
            "suggestedFollowUps": follow_ups,
        }

    def analyze_indicator_query(self, query: str) -> Dict[str, Any]:
        q = query.lower()
        if "rsi" in q:
            title = "Relative Strength Index (RSI 14)"
            thesis = "RSI measures the speed and change of price movements on a scale of 0 to 100 to evaluate whether an equity is overbought or oversold."
            details = (
                "### Understanding RSI 14 in Indian Markets\n"
                "The Relative Strength Index was developed by J. Welles Wilder. It computes the ratio of higher closes to lower closes over a standard 14-day lookback.\n\n"
                "- **RSI > 70 (Overbought)**: Indicates strong buyer momentum, but also signals that the asset may be due for a consolidation or pullback.\n"
                "- **RSI < 30 (Oversold)**: Reflects intense seller capitulation where selling exhaustion often precedes technical rebounds.\n"
                "- **50 Centerline Filter**: Institutional traders frequently treat the 50 level as a trend divider. RSI holding above 50 validates bullish continuation in NSE stocks.\n\n"
                "### Best Practice Integration\n"
                "Never trade RSI in isolation. Combine it with moving average trend alignment (SMA 20/50) and MACD trend confirmation to avoid false breakdown traps in trending markets."
            )
            drivers = [
                {"title": "0-100 Mathematical Scale", "description": "Normalized momentum oscillator tracking 14 sessions of upward vs downward closing price velocity.", "impact": "neutral"},
                {"title": "70/30 Extremes", "description": "Standard thresholds for identifying overbought extensions and oversold exhaustion points.", "impact": "warning"},
                {"title": "50 Centerline Rule", "description": "Sustained trading above 50 confirms buyer volume outstripping seller volume.", "impact": "bullish"},
            ]
            follow_ups = [
                "How does RSI divergence signal trend reversals in NIFTY stocks?",
                "What is the difference between RSI and Stochastic Oscillator?",
                "Analyze Reliance RSI and momentum setup.",
            ]
        elif "macd" in q:
            title = "Moving Average Convergence Divergence (MACD)"
            thesis = "MACD is a trend-following momentum indicator that calculates the relationship between two exponential moving averages of a security's price."
            details = (
                "### Anatomy of MACD (12, 26, 9)\n"
                "MACD consists of three components:\n"
                "1. **MACD Line**: 12-day EMA minus 26-day EMA.\n"
                "2. **Signal Line**: 9-day EMA of the MACD line.\n"
                "3. **Histogram**: Difference between the MACD Line and Signal Line.\n\n"
                "### Key Signals on NSE Equities\n"
                "- **Bullish Crossover**: MACD line crossing above Signal line indicates accelerating upward momentum.\n"
                "- **Bearish Crossover**: MACD line crossing below Signal line indicates fading momentum.\n"
                "- **Zero-Line Cross**: Passing above zero confirms that short-term momentum (12 EMA) exceeds intermediate momentum (26 EMA)."
            )
            drivers = [
                {"title": "Exponential Weighting", "description": "Emphasizes recent price changes to react faster than simple moving averages.", "impact": "bullish"},
                {"title": "Histogram Velocity", "description": "Bar height measures the rate of momentum acceleration or deceleration.", "impact": "neutral"},
            ]
            follow_ups = [
                "How to spot MACD histogram divergence?",
                "Why combine MACD with SMA 50?",
                "Analyze TCS MACD indicators.",
            ]
        else:
            title = "Moving Average Strategies (SMA & EMA)"
            thesis = "Moving averages smooth daily price noise to reveal underlying trend direction, dynamic support, and structural trend transitions."
            details = (
                "### Moving Averages Overview\n"
                "Moving averages calculate the average closing price over a designated period:\n"
                "- **20-Day SMA / EMA**: Short-term tactical trend and immediate dynamic support.\n"
                "- **50-Day SMA**: Intermediate trend benchmark utilized by institutional investors.\n"
                "- **Golden Cross**: When SMA 20 or SMA 50 crosses above SMA 200, signalling long-term bullish structural regime.\n"
                "- **Death Cross**: When SMA 50 crosses below SMA 200, signalling prolonged bearish headwinds."
            )
            drivers = [
                {"title": "Lag vs Smoothness", "description": "Longer moving averages offer smoother trend signals at the expense of entry latency.", "impact": "neutral"},
                {"title": "Dynamic Support & Resistance", "description": "Institutional buyers often accumulate Indian large caps near the rising 50-day SMA.", "impact": "bullish"},
            ]
            follow_ups = [
                "What is a Golden Cross in Indian stocks?",
                "How does EMA 20 differ from SMA 20?",
                "Analyze Infosys moving average alignment.",
            ]

        return {
            "query": query,
            "symbol": None,
            "companyName": None,
            "category": "indicator_explainer",
            "sentiment": "Neutral",
            "confidenceScore": 92,
            "executiveThesis": thesis,
            "detailedAnalysis": details,
            "keyDrivers": drivers,
            "bullScenario": {
                "title": "Constructive Signal Confirmation",
                "triggerCondition": "Indicator confirms price breakout with volume expansion across higher timeframes.",
                "targetArea": "Upper trend channel continuation",
                "probability": "High",
            },
            "bearScenario": {
                "title": "Failed Signal / Divergence Trap",
                "triggerCondition": "Price pushes to higher high while indicator prints lower peak (bearish divergence).",
                "targetArea": "Support retest and consolidation",
                "probability": "Moderate",
            },
            "riskFactors": [
                "False signals in sideways / consolidating chop markets.",
                "Indicator lag during rapid macro-driven gap openings on NSE/BSE.",
                "Risk of over-optimizing parameters on single stock historical samples.",
            ],
            "technicalSummary": None,
            "suggestedFollowUps": follow_ups,
        }

    def analyze_sector_or_market_query(self, query: str) -> Dict[str, Any]:
        thesis = (
            "Indian equities (NSE/BSE) reflect active sector rotation driven by earnings growth, "
            "institutional FII/DII capital flows, and macroeconomic stability. Understanding sector leaders "
            "and laggards provides critical context prior to single-stock positioning."
        )
        details = (
            "### Indian Market Structural Overview\n"
            "Key pillars shaping the current Indian equity environment:\n"
            "- **Banking & Financials (NIFTY Bank)**: Acts as the market heavyweight with HDFC Bank, ICICI Bank, and SBI driving index liquidity.\n"
            "- **Technology (NIFTY IT)**: Highly correlated with US enterprise software spending, currency valuation (USD/INR), and global tech sentiment.\n"
            "- **Auto & Discretionary (NIFTY Auto)**: Driven by domestic consumption, EV adoption, and rural demand indices.\n"
            "- **Energy & Infrastructure (NIFTY Energy/Infra)**: Powered by capex cycles and manufacturing expansion (Make in India).\n\n"
            "### Tactical Risk Management\n"
            "Maintain balanced exposure across defensive (FMCG, Pharma) and cyclical (Banking, Metals, Auto) sectors to insulate against single-sector drawdowns."
        )
        drivers = [
            {"title": "Domestic DII Liquidity Inflows", "description": "Systematic Investment Plans (SIP) provide resilient support to Indian equities during global pullbacks.", "impact": "bullish"},
            {"title": "Sector Rotation Cycles", "description": "Capital shifts dynamically between high-beta momentum sectors and defensive value pockets.", "impact": "neutral"},
            {"title": "FII & Macro Sensitivity", "description": "Global interest rate trajectories and crude oil price swings impact Indian market volatility.", "impact": "warning"},
        ]
        return {
            "query": query,
            "symbol": "^NSEI",
            "companyName": "Indian Equities Market (NSE/BSE)",
            "category": "general_market",
            "sentiment": "Cautiously Optimistic",
            "confidenceScore": 88,
            "executiveThesis": thesis,
            "detailedAnalysis": details,
            "keyDrivers": drivers,
            "bullScenario": {
                "title": "Broad-Market Expansion",
                "triggerCondition": "NIFTY 50 and NIFTY Bank hold key support levels with broad sector breadth participation.",
                "targetArea": "New all-time index territory",
                "probability": "High",
            },
            "bearScenario": {
                "title": "Sector-Led Pullback",
                "triggerCondition": "Profit booking in heavyweights or sharp rise in global bond yields.",
                "targetArea": "Key moving average support cluster",
                "probability": "Moderate",
            },
            "riskFactors": [
                "Global macro volatility and currency exchange fluctuations.",
                "Valuation multiples in select mid-cap and small-cap segments.",
                "Commodity price volatility affecting input margins.",
            ],
            "technicalSummary": None,
            "suggestedFollowUps": [
                "Which Indian sector is currently showing the strongest momentum?",
                "How does NIFTY BANK performance impact NIFTY 50?",
                "Analyze Reliance and HDFC Bank technical positions.",
            ],
        }

    def _build_fallback_report(self, query: str, symbol: str, company_name: str, error: Optional[str]) -> Dict[str, Any]:
        return {
            "query": query,
            "symbol": symbol,
            "companyName": company_name,
            "category": "stock_deep_dive",
            "sentiment": "Neutral",
            "confidenceScore": 60,
            "executiveThesis": f"Research analysis for {company_name} ({symbol}). Market data connection active. {error if error else ''}",
            "detailedAnalysis": f"AlphaVision evaluated market inquiries for {company_name}. Please ensure market session data is active for updated indicators.",
            "keyDrivers": [
                {"title": "Market Connection", "description": f"NSE Equity {symbol}", "impact": "neutral"}
            ],
            "bullScenario": {
                "title": "Upside Continuation",
                "triggerCondition": "Breakout above recent trading resistance.",
                "targetArea": "Upper resistance level",
                "probability": "Moderate",
            },
            "bearScenario": {
                "title": "Downside Support Retest",
                "triggerCondition": "Break below recent swing low.",
                "targetArea": "Lower support level",
                "probability": "Moderate",
            },
            "riskFactors": ["Market volatility and ticker verification."],
            "technicalSummary": None,
            "suggestedFollowUps": [
                f"Analyze {company_name} with 1Y timeframe",
                "Explain RSI and MACD for Indian stocks",
            ],
        }

    def process_research_query(self, query: str, symbol: Optional[str] = None, timeframe: str = "1y") -> Dict[str, Any]:
        extracted_symbol = self.extract_symbol_from_query(query, symbol)
        category = self.classify_query_category(query, extracted_symbol)

        if category == "stock_deep_dive" and extracted_symbol:
            return self.analyze_stock_query(query, extracted_symbol)
        elif category == "indicator_explainer":
            return self.analyze_indicator_query(query)
        else:
            return self.analyze_sector_or_market_query(query)
