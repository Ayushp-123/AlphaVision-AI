"""Curated Indian equities directory and search/batch services."""

import yfinance as yf
from typing import List, Dict, Any, Optional
from app.services.analysis.technical import calculate_technical_indicators


INDIAN_EQUITIES_DIRECTORY = [
    # Energy & Conglomerates
    {"symbol": "RELIANCE.NS", "name": "Reliance Industries Ltd.", "sector": "Energy & Retail", "isPopular": True},
    {"symbol": "ONGC.NS", "name": "Oil and Natural Gas Corporation", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "NTPC.NS", "name": "NTPC Limited", "sector": "Power Generation", "isPopular": True},
    {"symbol": "POWERGRID.NS", "name": "Power Grid Corp of India", "sector": "Power Transmission", "isPopular": False},
    {"symbol": "BPCL.NS", "name": "Bharat Petroleum Corp Ltd", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "IOC.NS", "name": "Indian Oil Corporation", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "COALINDIA.NS", "name": "Coal India Limited", "sector": "Mining & Energy", "isPopular": False},
    {"symbol": "ADANIGREEN.NS", "name": "Adani Green Energy Ltd", "sector": "Renewable Energy", "isPopular": False},

    # Banking & Financials
    {"symbol": "HDFCBANK.NS", "name": "HDFC Bank Ltd.", "sector": "Banking & Financials", "isPopular": True},
    {"symbol": "ICICIBANK.NS", "name": "ICICI Bank Ltd.", "sector": "Banking & Financials", "isPopular": True},
    {"symbol": "SBIN.NS", "name": "State Bank of India", "sector": "Public Banking", "isPopular": True},
    {"symbol": "KOTAKBANK.NS", "name": "Kotak Mahindra Bank Ltd.", "sector": "Banking & Financials", "isPopular": True},
    {"symbol": "AXISBANK.NS", "name": "Axis Bank Ltd.", "sector": "Banking & Financials", "isPopular": True},
    {"symbol": "BAJFINANCE.NS", "name": "Bajaj Finance Ltd.", "sector": "Financial Services (NBFC)", "isPopular": True},
    {"symbol": "BAJAJFINSV.NS", "name": "Bajaj Finserv Ltd.", "sector": "Financial Services", "isPopular": False},
    {"symbol": "INDUSINDBK.NS", "name": "IndusInd Bank Ltd.", "sector": "Banking & Financials", "isPopular": False},
    {"symbol": "BANKBARODA.NS", "name": "Bank of Baroda", "sector": "Public Banking", "isPopular": False},
    {"symbol": "PNB.NS", "name": "Punjab National Bank", "sector": "Public Banking", "isPopular": False},
    {"symbol": "HDFCLIFE.NS", "name": "HDFC Life Insurance Co", "sector": "Insurance", "isPopular": False},
    {"symbol": "SBILIFE.NS", "name": "SBI Life Insurance Co", "sector": "Insurance", "isPopular": False},

    # Information Technology
    {"symbol": "TCS.NS", "name": "Tata Consultancy Services Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "INFY.NS", "name": "Infosys Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "WIPRO.NS", "name": "Wipro Limited", "sector": "Information Technology", "isPopular": True},
    {"symbol": "HCLTECH.NS", "name": "HCL Technologies Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "TECHM.NS", "name": "Tech Mahindra Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "LTIM.NS", "name": "LTIMindtree Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "PERSISTENT.NS", "name": "Persistent Systems Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "COFORGE.NS", "name": "Coforge Limited", "sector": "Information Technology", "isPopular": False},

    # Automotive & Mobility
    {"symbol": "TATAMOTORS.NS", "name": "Tata Motors Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "MARUTI.NS", "name": "Maruti Suzuki India Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "M&M.NS", "name": "Mahindra & Mahindra Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "BAJAJ-AUTO.NS", "name": "Bajaj Auto Ltd.", "sector": "Automotive (2W/3W)", "isPopular": False},
    {"symbol": "EICHERMOT.NS", "name": "Eicher Motors Ltd.", "sector": "Automotive (Royal Enfield)", "isPopular": False},
    {"symbol": "HEROMOTOCO.NS", "name": "Hero MotoCorp Ltd.", "sector": "Automotive", "isPopular": False},
    {"symbol": "TVSMOTOR.NS", "name": "TVS Motor Company", "sector": "Automotive", "isPopular": False},
    {"symbol": "BHARATFORG.NS", "name": "Bharat Forge Ltd.", "sector": "Auto Components", "isPopular": False},

    # Pharmaceuticals & Healthcare
    {"symbol": "SUNPHARMA.NS", "name": "Sun Pharmaceutical Industries", "sector": "Pharmaceuticals", "isPopular": True},
    {"symbol": "DRREDDY.NS", "name": "Dr. Reddy's Laboratories", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "CIPLA.NS", "name": "Cipla Limited", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "DIVISLAB.NS", "name": "Divi's Laboratories Ltd.", "sector": "Pharma & API", "isPopular": False},
    {"symbol": "APOLLOHOSP.NS", "name": "Apollo Hospitals Enterprise", "sector": "Healthcare & Hospitals", "isPopular": False},
    {"symbol": "LUPIN.NS", "name": "Lupin Limited", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "ZYDUSLIFE.NS", "name": "Zydus Lifesciences", "sector": "Pharmaceuticals", "isPopular": False},

    # FMCG & Consumer Goods
    {"symbol": "ITC.NS", "name": "ITC Ltd.", "sector": "FMCG & Conglomerate", "isPopular": True},
    {"symbol": "HINDUNILVR.NS", "name": "Hindustan Unilever Ltd.", "sector": "Fast Moving Consumer Goods", "isPopular": True},
    {"symbol": "NESTLEIND.NS", "name": "Nestle India Ltd.", "sector": "FMCG (Food & Nutrition)", "isPopular": False},
    {"symbol": "BRITANNIA.NS", "name": "Britannia Industries Ltd.", "sector": "FMCG (Bakery)", "isPopular": False},
    {"symbol": "TATACONSUM.NS", "name": "Tata Consumer Products Ltd.", "sector": "FMCG & Beverages", "isPopular": False},
    {"symbol": "DABUR.NS", "name": "Dabur India Ltd.", "sector": "FMCG (Ayurveda/Personal)", "isPopular": False},
    {"symbol": "MARICO.NS", "name": "Marico Limited", "sector": "FMCG", "isPopular": False},
    {"symbol": "GODREJCP.NS", "name": "Godrej Consumer Products", "sector": "FMCG", "isPopular": False},
    {"symbol": "COLPAL.NS", "name": "Colgate-Palmolive (India)", "sector": "FMCG (Oral Care)", "isPopular": False},

    # Telecom & Tech Consumer
    {"symbol": "BHARTIARTL.NS", "name": "Bharti Airtel Ltd.", "sector": "Telecommunications", "isPopular": True},
    {"symbol": "ZOMATO.NS", "name": "Zomato Limited", "sector": "Consumer Internet / Delivery", "isPopular": True},
    {"symbol": "JIOFIN.NS", "name": "Jio Financial Services", "sector": "Financial Tech / Services", "isPopular": True},

    # Capital Goods, Infrastructure & Metals
    {"symbol": "LT.NS", "name": "Larsen & Toubro Ltd.", "sector": "Infrastructure & Engineering", "isPopular": True},
    {"symbol": "TATASTEEL.NS", "name": "Tata Steel Ltd.", "sector": "Metals & Steel", "isPopular": True},
    {"symbol": "JSWSTEEL.NS", "name": "JSW Steel Ltd.", "sector": "Metals & Steel", "isPopular": False},
    {"symbol": "HINDALCO.NS", "name": "Hindalco Industries Ltd.", "sector": "Aluminium & Copper", "isPopular": False},
    {"symbol": "VEDL.NS", "name": "Vedanta Limited", "sector": "Metals & Natural Resources", "isPopular": False},
    {"symbol": "ADANIENT.NS", "name": "Adani Enterprises Ltd.", "sector": "Infrastructure Incubator", "isPopular": True},
    {"symbol": "ADANIPORTS.NS", "name": "Adani Ports and SEZ Ltd.", "sector": "Ports & Logistics", "isPopular": False},
    {"symbol": "ULTRACEMCO.NS", "name": "UltraTech Cement Ltd.", "sector": "Cement & Building Materials", "isPopular": False},
    {"symbol": "GRASIM.NS", "name": "Grasim Industries Ltd.", "sector": "Diversified / Chemicals", "isPopular": False},
    {"symbol": "TITAN.NS", "name": "Titan Company Ltd.", "sector": "Consumer Discretionary (Jewellery/Watches)", "isPopular": True},
    {"symbol": "ASIANPAINT.NS", "name": "Asian Paints Ltd.", "sector": "Paints & Home Decor", "isPopular": True},
    {"symbol": "BERGEPAINT.NS", "name": "Berger Paints India", "sector": "Paints", "isPopular": False},
    {"symbol": "PIDILITIND.NS", "name": "Pidilite Industries Ltd.", "sector": "Specialty Chemicals (Fevicol)", "isPopular": False},
    {"symbol": "SIEMENS.NS", "name": "Siemens Limited", "sector": "Capital Goods & Automation", "isPopular": False},
    {"symbol": "ABB.NS", "name": "ABB India Limited", "sector": "Industrial Robotics & Automation", "isPopular": False},
    {"symbol": "BHEL.NS", "name": "Bharat Heavy Electricals Ltd.", "sector": "Heavy Electricals", "isPopular": False},
    {"symbol": "HAL.NS", "name": "Hindustan Aeronautics Ltd.", "sector": "Defence & Aerospace", "isPopular": True},
    {"symbol": "BEL.NS", "name": "Bharat Electronics Ltd.", "sector": "Defence Electronics", "isPopular": True},
]

SYMBOL_LOOKUP = {item["symbol"]: item for item in INDIAN_EQUITIES_DIRECTORY}


class StockDirectoryService:
    """Provides stock directory listing, ticker fuzzy search, and batch live quotes."""

    def search_stocks(self, query: str, limit: int = 10) -> Dict[str, Any]:
        q = query.strip().upper()
        if not q:
            # Return popular stocks
            results = [s for s in INDIAN_EQUITIES_DIRECTORY if s.get("isPopular", False)][:limit]
            return {"count": len(results), "results": results}

        exact_matches = []
        prefix_matches = []
        name_matches = []
        sector_matches = []

        for stock in INDIAN_EQUITIES_DIRECTORY:
            clean_sym = stock["symbol"].replace(".NS", "")
            if clean_sym == q or stock["symbol"] == q:
                exact_matches.append(stock)
            elif clean_sym.startswith(q) or stock["symbol"].startswith(q):
                prefix_matches.append(stock)
            elif q in stock["name"].upper():
                name_matches.append(stock)
            elif q in stock["sector"].upper():
                sector_matches.append(stock)

        combined = exact_matches + prefix_matches + name_matches + sector_matches
        # Deduplicate preserving order
        seen = set()
        deduped = []
        for item in combined:
            if item["symbol"] not in seen:
                seen.add(item["symbol"])
                deduped.append(item)

        results = deduped[:limit]
        return {"count": len(results), "results": results}

    def get_batch_quotes(self, symbols: List[str]) -> Dict[str, Any]:
        if not symbols:
            return {"count": 0, "quotes": []}

        # Normalize symbols
        normalized_symbols = [
            s.upper() if (s.upper().endswith(".NS") or s.upper().endswith(".BO")) else f"{s.upper()}.NS"
            for s in symbols[:20]  # Cap at 20 for batch performance
        ]

        quotes = []
        try:
            data = yf.download(
                normalized_symbols,
                period="1mo",
                interval="1d",
                auto_adjust=False,
                progress=False,
                group_by="ticker" if len(normalized_symbols) > 1 else False,
            )
        except Exception as err:
            print(f"Error fetching batch quotes: {err}")
            data = None

        for sym in normalized_symbols:
            company_info = SYMBOL_LOOKUP.get(sym, {"name": sym.replace(".NS", ""), "sector": "NSE Equity"})
            try:
                stock_df = None
                if data is not None and not data.empty:
                    if len(normalized_symbols) == 1:
                        stock_df = data.copy()
                    elif sym in data:
                        stock_df = data[sym].copy()

                if stock_df is not None and not stock_df.dropna(subset=["Close"]).empty:
                    clean_df = stock_df.dropna(subset=["Close"])
                    latest = clean_df.iloc[-1]
                    price = float(latest["Close"])
                    volume = float(latest["Volume"]) if "Volume" in latest else 0.0

                    if len(clean_df) >= 2:
                        prev_close = float(clean_df["Close"].iloc[-2])
                    else:
                        prev_close = float(latest["Open"]) if "Open" in latest else price

                    change = price - prev_close
                    change_percent = (change / prev_close) * 100 if prev_close != 0 else 0.0

                    # Calculate simplified technical score
                    score = None
                    try:
                        if len(clean_df) >= 20:
                            calc_df = calculate_technical_indicators(clean_df)
                            calc_latest = calc_df.iloc[-1]
                            rsi = float(calc_latest.get("RSI_14", 50))
                            sma20 = float(calc_latest.get("SMA_20", price))
                            macd = float(calc_latest.get("MACD", 0))
                            macd_sig = float(calc_latest.get("MACD_Signal", 0))

                            rsi_score = 17.5 + ((rsi - 50) / 20) * 17.5 if 30 <= rsi <= 70 else (30 if rsi > 70 else 10)
                            macd_score = 30 if macd > macd_sig else 10
                            trend_score = 25 if price >= sma20 else 5
                            score = int(min(100, max(0, rsi_score + macd_score + trend_score)))
                    except Exception:
                        score = None

                    quotes.append({
                        "symbol": sym,
                        "name": company_info["name"],
                        "price": round(price, 2),
                        "previousClose": round(prev_close, 2),
                        "change": round(change, 2),
                        "changePercent": round(change_percent, 2),
                        "volume": volume,
                        "technicalScore": score,
                        "status": "available",
                    })
                else:
                    quotes.append({
                        "symbol": sym,
                        "name": company_info["name"],
                        "price": None,
                        "previousClose": None,
                        "change": None,
                        "changePercent": None,
                        "volume": None,
                        "technicalScore": None,
                        "status": "unavailable",
                    })
            except Exception as e:
                quotes.append({
                    "symbol": sym,
                    "name": company_info["name"],
                    "price": None,
                    "previousClose": None,
                    "change": None,
                    "changePercent": None,
                    "volume": None,
                    "technicalScore": None,
                    "status": "unavailable",
                })

        return {"count": len(quotes), "quotes": quotes}
