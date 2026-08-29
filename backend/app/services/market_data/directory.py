"""Curated Indian equities directory and search/batch services."""

import yfinance as yf
from typing import List, Dict, Any, Optional
from app.services.analysis.technical import calculate_technical_indicators


INDIAN_EQUITIES_DIRECTORY = [
    # Energy, Power & Conglomerates
    {"symbol": "RELIANCE.NS", "name": "Reliance Industries Ltd.", "sector": "Energy & Retail", "isPopular": True},
    {"symbol": "ONGC.NS", "name": "Oil and Natural Gas Corporation", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "NTPC.NS", "name": "NTPC Limited", "sector": "Power Generation", "isPopular": True},
    {"symbol": "POWERGRID.NS", "name": "Power Grid Corp of India", "sector": "Power Transmission", "isPopular": False},
    {"symbol": "BPCL.NS", "name": "Bharat Petroleum Corp Ltd", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "IOC.NS", "name": "Indian Oil Corporation", "sector": "Oil & Gas", "isPopular": False},
    {"symbol": "COALINDIA.NS", "name": "Coal India Limited", "sector": "Mining & Energy", "isPopular": False},
    {"symbol": "TATAPOWER.NS", "name": "Tata Power Co. Ltd.", "sector": "Power & EV Infrastructure", "isPopular": True},
    {"symbol": "ADANIGREEN.NS", "name": "Adani Green Energy Ltd", "sector": "Renewable Energy", "isPopular": False},
    {"symbol": "ADANIPOWER.NS", "name": "Adani Power Ltd.", "sector": "Thermal Power Generation", "isPopular": False},
    {"symbol": "GAIL.NS", "name": "GAIL (India) Ltd.", "sector": "Natural Gas Transmission", "isPopular": False},
    {"symbol": "NHPC.NS", "name": "NHPC Limited", "sector": "Hydroelectric Power", "isPopular": False},
    {"symbol": "OIL.NS", "name": "Oil India Limited", "sector": "Oil Exploration", "isPopular": False},

    # Banking & Financial Services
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
    {"symbol": "CANBK.NS", "name": "Canara Bank", "sector": "Public Banking", "isPopular": False},
    {"symbol": "UNIONBANK.NS", "name": "Union Bank of India", "sector": "Public Banking", "isPopular": False},
    {"symbol": "IDFCFIRSTB.NS", "name": "IDFC FIRST Bank Ltd.", "sector": "Banking & Financials", "isPopular": False},
    {"symbol": "FEDERALBNK.NS", "name": "Federal Bank Ltd.", "sector": "Banking & Financials", "isPopular": False},
    {"symbol": "HDFCLIFE.NS", "name": "HDFC Life Insurance Co", "sector": "Insurance", "isPopular": False},
    {"symbol": "SBILIFE.NS", "name": "SBI Life Insurance Co", "sector": "Insurance", "isPopular": False},
    {"symbol": "ICICIPRULI.NS", "name": "ICICI Prudential Life Insurance", "sector": "Insurance", "isPopular": False},
    {"symbol": "ICICIGI.NS", "name": "ICICI Lombard General Insurance", "sector": "General Insurance", "isPopular": False},
    {"symbol": "MUTHOOTFIN.NS", "name": "Muthoot Finance Ltd.", "sector": "Gold Loans & NBFC", "isPopular": False},
    {"symbol": "CHOLAFIN.NS", "name": "Cholamandalam Investment & Finance", "sector": "Vehicle Financing & NBFC", "isPopular": False},
    {"symbol": "SHRIRAMFIN.NS", "name": "Shriram Finance Ltd.", "sector": "Commercial NBFC", "isPopular": False},
    {"symbol": "PFC.NS", "name": "Power Finance Corporation", "sector": "Power Sector NBFC", "isPopular": False},
    {"symbol": "RECLTD.NS", "name": "REC Limited", "sector": "Infrastructure NBFC", "isPopular": False},

    # Information Technology & Software
    {"symbol": "TCS.NS", "name": "Tata Consultancy Services Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "INFY.NS", "name": "Infosys Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "WIPRO.NS", "name": "Wipro Limited", "sector": "Information Technology", "isPopular": True},
    {"symbol": "HCLTECH.NS", "name": "HCL Technologies Ltd.", "sector": "Information Technology", "isPopular": True},
    {"symbol": "TECHM.NS", "name": "Tech Mahindra Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "LTIM.NS", "name": "LTIMindtree Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "PERSISTENT.NS", "name": "Persistent Systems Ltd.", "sector": "Information Technology", "isPopular": False},
    {"symbol": "COFORGE.NS", "name": "Coforge Limited", "sector": "Information Technology", "isPopular": False},
    {"symbol": "MPHASIS.NS", "name": "Mphasis Limited", "sector": "Information Technology", "isPopular": False},
    {"symbol": "KPITTECH.NS", "name": "KPIT Technologies Ltd.", "sector": "Automotive Software & Mobility", "isPopular": False},
    {"symbol": "TATAELXSI.NS", "name": "Tata Elxsi Ltd.", "sector": "Design & Technology Services", "isPopular": False},
    {"symbol": "LTTS.NS", "name": "L&T Technology Services", "sector": "Engineering R&D Services", "isPopular": False},

    # Automotive & Mobility
    {"symbol": "TATAMOTORS.NS", "name": "Tata Motors Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "MARUTI.NS", "name": "Maruti Suzuki India Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "M&M.NS", "name": "Mahindra & Mahindra Ltd.", "sector": "Automotive", "isPopular": True},
    {"symbol": "BAJAJ-AUTO.NS", "name": "Bajaj Auto Ltd.", "sector": "Automotive (2W/3W)", "isPopular": False},
    {"symbol": "EICHERMOT.NS", "name": "Eicher Motors Ltd.", "sector": "Automotive (Royal Enfield)", "isPopular": False},
    {"symbol": "HEROMOTOCO.NS", "name": "Hero MotoCorp Ltd.", "sector": "Automotive", "isPopular": False},
    {"symbol": "TVSMOTOR.NS", "name": "TVS Motor Company", "sector": "Automotive", "isPopular": False},
    {"symbol": "BHARATFORG.NS", "name": "Bharat Forge Ltd.", "sector": "Auto Components", "isPopular": False},
    {"symbol": "MOTHERSON.NS", "name": "Samvardhana Motherson International", "sector": "Auto Components & Wiring", "isPopular": False},
    {"symbol": "BOSCHLTD.NS", "name": "Bosch Limited", "sector": "Automotive Engineering", "isPopular": False},
    {"symbol": "MRF.NS", "name": "MRF Limited", "sector": "Tyres & Rubber", "isPopular": False},
    {"symbol": "APOLLOTYRE.NS", "name": "Apollo Tyres Ltd.", "sector": "Tyres & Rubber", "isPopular": False},
    {"symbol": "SONACOMS.NS", "name": "Sona BLW Precision Forgings", "sector": "EV Driveline Systems", "isPopular": False},

    # Pharmaceuticals & Healthcare
    {"symbol": "SUNPHARMA.NS", "name": "Sun Pharmaceutical Industries", "sector": "Pharmaceuticals", "isPopular": True},
    {"symbol": "DRREDDY.NS", "name": "Dr. Reddy's Laboratories", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "CIPLA.NS", "name": "Cipla Limited", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "DIVISLAB.NS", "name": "Divi's Laboratories Ltd.", "sector": "Pharma & API", "isPopular": False},
    {"symbol": "APOLLOHOSP.NS", "name": "Apollo Hospitals Enterprise", "sector": "Healthcare & Hospitals", "isPopular": False},
    {"symbol": "LUPIN.NS", "name": "Lupin Limited", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "ZYDUSLIFE.NS", "name": "Zydus Lifesciences", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "AUROPHARMA.NS", "name": "Aurobindo Pharma Ltd.", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "TORNTPHARM.NS", "name": "Torrent Pharmaceuticals", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "MANKIND.NS", "name": "Mankind Pharma Ltd.", "sector": "Consumer Healthcare & Formulations", "isPopular": False},
    {"symbol": "ALKEM.NS", "name": "Alkem Laboratories Ltd.", "sector": "Pharmaceuticals", "isPopular": False},
    {"symbol": "MAXHEALTH.NS", "name": "Max Healthcare Institute", "sector": "Healthcare & Hospitals", "isPopular": False},
    {"symbol": "FORTIS.NS", "name": "Fortis Healthcare Ltd.", "sector": "Healthcare & Hospitals", "isPopular": False},
    {"symbol": "BIOCON.NS", "name": "Biocon Limited", "sector": "Biotechnology & Biosimilars", "isPopular": False},

    # FMCG & Consumer Staples
    {"symbol": "ITC.NS", "name": "ITC Ltd.", "sector": "FMCG & Conglomerate", "isPopular": True},
    {"symbol": "HINDUNILVR.NS", "name": "Hindustan Unilever Ltd.", "sector": "Fast Moving Consumer Goods", "isPopular": True},
    {"symbol": "NESTLEIND.NS", "name": "Nestle India Ltd.", "sector": "FMCG (Food & Nutrition)", "isPopular": False},
    {"symbol": "BRITANNIA.NS", "name": "Britannia Industries Ltd.", "sector": "FMCG (Bakery)", "isPopular": False},
    {"symbol": "TATACONSUM.NS", "name": "Tata Consumer Products Ltd.", "sector": "FMCG & Beverages", "isPopular": False},
    {"symbol": "DABUR.NS", "name": "Dabur India Ltd.", "sector": "FMCG (Ayurveda/Personal)", "isPopular": False},
    {"symbol": "MARICO.NS", "name": "Marico Limited", "sector": "FMCG (Personal Care)", "isPopular": False},
    {"symbol": "GODREJCP.NS", "name": "Godrej Consumer Products", "sector": "FMCG", "isPopular": False},
    {"symbol": "COLPAL.NS", "name": "Colgate-Palmolive (India)", "sector": "FMCG (Oral Care)", "isPopular": False},
    {"symbol": "VBL.NS", "name": "Varun Beverages Ltd.", "sector": "FMCG & Beverages (Pepsi Franchisee)", "isPopular": True},
    {"symbol": "PGHH.NS", "name": "Procter & Gamble Hygiene and Health", "sector": "FMCG (Hygiene)", "isPopular": False},
    {"symbol": "EMAMILTD.NS", "name": "Emami Limited", "sector": "FMCG (Personal Care)", "isPopular": False},

    # Consumer Discretionary & Retail
    {"symbol": "TITAN.NS", "name": "Titan Company Ltd.", "sector": "Consumer Discretionary (Jewellery/Watches)", "isPopular": True},
    {"symbol": "TRENT.NS", "name": "Trent Limited (Westside/Zudio)", "sector": "Retail & Fashion", "isPopular": True},
    {"symbol": "DMART.NS", "name": "Avenue Supermarts Ltd. (DMart)", "sector": "Retail Supermarkets", "isPopular": True},
    {"symbol": "HAVELLS.NS", "name": "Havells India Ltd.", "sector": "Consumer Electricals & Appliances", "isPopular": False},
    {"symbol": "VOLTAS.NS", "name": "Voltas Limited", "sector": "Air Conditioning & Cooling", "isPopular": False},
    {"symbol": "PAGEIND.NS", "name": "Page Industries Ltd. (Jockey)", "sector": "Apparel & Innerwear", "isPopular": False},
    {"symbol": "BATAINDIA.NS", "name": "Bata India Ltd.", "sector": "Footwear & Retail", "isPopular": False},
    {"symbol": "DIXON.NS", "name": "Dixon Technologies (India)", "sector": "Electronic Manufacturing Services", "isPopular": False},
    {"symbol": "KALYANKJIL.NS", "name": "Kalyan Jewellers India", "sector": "Retail Jewellery", "isPopular": False},

    # Metals, Mining & Natural Resources
    {"symbol": "TATASTEEL.NS", "name": "Tata Steel Ltd.", "sector": "Metals & Steel", "isPopular": True},
    {"symbol": "JSWSTEEL.NS", "name": "JSW Steel Ltd.", "sector": "Metals & Steel", "isPopular": False},
    {"symbol": "HINDALCO.NS", "name": "Hindalco Industries Ltd.", "sector": "Aluminium & Copper", "isPopular": False},
    {"symbol": "VEDL.NS", "name": "Vedanta Limited", "sector": "Metals & Natural Resources", "isPopular": False},
    {"symbol": "JINDALSTEL.NS", "name": "Jindal Steel & Power Ltd.", "sector": "Metals & Steel", "isPopular": False},
    {"symbol": "NMDC.NS", "name": "NMDC Limited", "sector": "Iron Ore Mining", "isPopular": False},
    {"symbol": "SAIL.NS", "name": "Steel Authority of India Ltd.", "sector": "Public Sector Steel", "isPopular": False},
    {"symbol": "NATIONALUM.NS", "name": "National Aluminium Co. Ltd.", "sector": "Aluminium Mining & Metal", "isPopular": False},

    # Capital Goods, Defence, Infrastructure & Industrials
    {"symbol": "LT.NS", "name": "Larsen & Toubro Ltd.", "sector": "Infrastructure & Engineering", "isPopular": True},
    {"symbol": "HAL.NS", "name": "Hindustan Aeronautics Ltd.", "sector": "Defence & Aerospace", "isPopular": True},
    {"symbol": "BEL.NS", "name": "Bharat Electronics Ltd.", "sector": "Defence Electronics", "isPopular": True},
    {"symbol": "BDL.NS", "name": "Bharat Dynamics Ltd.", "sector": "Defence Guided Missiles", "isPopular": False},
    {"symbol": "MAZDOCK.NS", "name": "Mazagon Dock Shipbuilders", "sector": "Defence Ship & Submarine Building", "isPopular": False},
    {"symbol": "COCHINSHIP.NS", "name": "Cochin Shipyard Ltd.", "sector": "Shipbuilding & Marine Repair", "isPopular": False},
    {"symbol": "SIEMENS.NS", "name": "Siemens Limited", "sector": "Capital Goods & Industrial Tech", "isPopular": False},
    {"symbol": "ABB.NS", "name": "ABB India Limited", "sector": "Industrial Robotics & Automation", "isPopular": False},
    {"symbol": "BHEL.NS", "name": "Bharat Heavy Electricals Ltd.", "sector": "Heavy Electricals", "isPopular": False},
    {"symbol": "CUMMINSIND.NS", "name": "Cummins India Ltd.", "sector": "Engines & Heavy Power Generation", "isPopular": False},
    {"symbol": "POLYCAB.NS", "name": "Polycab India Ltd.", "sector": "Wires, Cables & Fast Moving Electricals", "isPopular": False},
    {"symbol": "KEI.NS", "name": "KEI Industries Ltd.", "sector": "Cables & EPC Projects", "isPopular": False},
    {"symbol": "CGPOWER.NS", "name": "CG Power and Industrial Solutions", "sector": "Electrical Motors & Semiconductors", "isPopular": False},
    {"symbol": "SUZLON.NS", "name": "Suzlon Energy Ltd.", "sector": "Wind Energy Turbines", "isPopular": False},
    {"symbol": "ADANIENT.NS", "name": "Adani Enterprises Ltd.", "sector": "Infrastructure Incubator", "isPopular": True},
    {"symbol": "ADANIPORTS.NS", "name": "Adani Ports and SEZ Ltd.", "sector": "Ports & Logistics", "isPopular": False},
    {"symbol": "ULTRACEMCO.NS", "name": "UltraTech Cement Ltd.", "sector": "Cement & Building Materials", "isPopular": False},
    {"symbol": "GRASIM.NS", "name": "Grasim Industries Ltd.", "sector": "Diversified / Chemicals & VSF", "isPopular": False},
    {"symbol": "AMBUJACEM.NS", "name": "Ambuja Cements Ltd.", "sector": "Cement & Building Materials", "isPopular": False},
    {"symbol": "SHREECEM.NS", "name": "Shree Cement Ltd.", "sector": "Cement Manufacturing", "isPopular": False},
    {"symbol": "ACC.NS", "name": "ACC Limited", "sector": "Cement Manufacturing", "isPopular": False},
    {"symbol": "DLF.NS", "name": "DLF Limited", "sector": "Real Estate & Commercial Urban Dev", "isPopular": False},
    {"symbol": "GODREJPROP.NS", "name": "Godrej Properties Ltd.", "sector": "Residential Real Estate", "isPopular": False},
    {"symbol": "OBEROIRLTY.NS", "name": "Oberoi Realty Ltd.", "sector": "Premium Urban Real Estate", "isPopular": False},

    # Chemicals, Paints & Materials
    {"symbol": "ASIANPAINT.NS", "name": "Asian Paints Ltd.", "sector": "Paints & Home Decor", "isPopular": True},
    {"symbol": "BERGEPAINT.NS", "name": "Berger Paints India", "sector": "Paints & Coatings", "isPopular": False},
    {"symbol": "PIDILITIND.NS", "name": "Pidilite Industries Ltd.", "sector": "Specialty Adhesives (Fevicol)", "isPopular": False},
    {"symbol": "SRF.NS", "name": "SRF Limited", "sector": "Specialty Chemicals & Fluorochemicals", "isPopular": False},
    {"symbol": "PIIND.NS", "name": "PI Industries Ltd.", "sector": "Agrochemicals & Fine Chemicals", "isPopular": False},
    {"symbol": "DEEPAKNTR.NS", "name": "Deepak Nitrite Ltd.", "sector": "Basic & Fine Chemicals", "isPopular": False},
    {"symbol": "TATACHEM.NS", "name": "Tata Chemicals Ltd.", "sector": "Soda Ash & Specialty Materials", "isPopular": False},
    {"symbol": "AARTIIND.NS", "name": "Aarti Industries Ltd.", "sector": "Specialty Chemicals & Benzene Derivatives", "isPopular": False},
    {"symbol": "GUJGASLTD.NS", "name": "Gujarat Gas Limited", "sector": "City Gas Distribution", "isPopular": False},
    {"symbol": "IGL.NS", "name": "Indraprastha Gas Limited", "sector": "City Gas Distribution (CNG/PNG)", "isPopular": False},

    # Telecom, Internet & Consumer Tech
    {"symbol": "BHARTIARTL.NS", "name": "Bharti Airtel Ltd.", "sector": "Telecommunications", "isPopular": True},
    {"symbol": "IDEA.NS", "name": "Vodafone Idea Ltd.", "sector": "Telecommunications", "isPopular": False},
    {"symbol": "INDUSTOWER.NS", "name": "Indus Towers Ltd.", "sector": "Telecom Infrastructure Towers", "isPopular": False},
    {"symbol": "ZOMATO.NS", "name": "Zomato Limited", "sector": "Consumer Internet & Food Delivery", "isPopular": True},
    {"symbol": "JIOFIN.NS", "name": "Jio Financial Services", "sector": "Financial Tech & Asset Management", "isPopular": True},
    {"symbol": "PAYTM.NS", "name": "One97 Communications (Paytm)", "sector": "Fintech & Digital Payments", "isPopular": False},
    {"symbol": "POLICYBZR.NS", "name": "PB Fintech (Policybazaar)", "sector": "Insurance Tech & Marketplace", "isPopular": False},
    {"symbol": "NYKAA.NS", "name": "FSN E-Commerce (Nykaa)", "sector": "Beauty & Fashion E-Commerce", "isPopular": False},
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
