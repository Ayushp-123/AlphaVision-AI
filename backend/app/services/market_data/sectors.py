"""Service to fetch and process Indian Sectoral Indices data."""

import yfinance as yf
from typing import List, Dict, Any


NSE_SECTORS = [
    {
        "name": "NIFTY BANK",
        "symbol": "^NSEBANK",
        "sector": "Banking & Financials",
        "topStocks": ["HDFCBANK.NS", "ICICIBANK.NS", "SBIN.NS", "KOTAKBANK.NS", "AXISBANK.NS"],
    },
    {
        "name": "NIFTY IT",
        "symbol": "^CNXIT",
        "sector": "Information Technology",
        "topStocks": ["TCS.NS", "INFY.NS", "WIPRO.NS", "HCLTECH.NS", "TECHM.NS"],
    },
    {
        "name": "NIFTY AUTO",
        "symbol": "^CNXAUTO",
        "sector": "Automotive",
        "topStocks": ["TATAMOTORS.NS", "MARUTI.NS", "M&M.NS", "BAJAJ-AUTO.NS"],
    },
    {
        "name": "NIFTY PHARMA",
        "symbol": "^CNXPHARMA",
        "sector": "Pharmaceuticals & Healthcare",
        "topStocks": ["SUNPHARMA.NS", "DRREDDY.NS", "CIPLA.NS", "DIVISLAB.NS"],
    },
    {
        "name": "NIFTY FMCG",
        "symbol": "^CNXFMCG",
        "sector": "Fast Moving Consumer Goods",
        "topStocks": ["ITC.NS", "HINDUNILVR.NS", "NESTLEIND.NS", "BRITANNIA.NS"],
    },
    {
        "name": "NIFTY ENERGY",
        "symbol": "^CNXENERGY",
        "sector": "Oil, Gas & Energy",
        "topStocks": ["RELIANCE.NS", "ONGC.NS", "NTPC.NS", "POWERGRID.NS", "BPCL.NS"],
    },
    {
        "name": "NIFTY METAL",
        "symbol": "^CNXMETAL",
        "sector": "Metals & Mining",
        "topStocks": ["TATASTEEL.NS", "JSWSTEEL.NS", "HINDALCO.NS", "VEDL.NS"],
    },
    {
        "name": "NIFTY INFRA",
        "symbol": "^CNXINFRA",
        "sector": "Infrastructure & Capital Goods",
        "topStocks": ["LT.NS", "ULTRACEMCO.NS", "GRASIM.NS", "ADANIPORTS.NS"],
    },
]


class SectorService:
    """Retrieves and calculates performance metrics for Indian Market Sectors."""

    def get_sector_overview(self) -> Dict[str, Any]:
        symbols = [item["symbol"] for item in NSE_SECTORS]

        try:
            data = yf.download(
                symbols,
                period="5d",
                interval="1d",
                auto_adjust=False,
                progress=False,
                group_by="ticker",
            )
        except Exception as err:
            print(f"Error fetching sectoral market data: {err}")
            data = None

        sectors_result: List[Dict[str, Any]] = []

        for sector in NSE_SECTORS:
            symbol = sector["symbol"]
            try:
                if data is not None and not data.empty and symbol in data:
                    sector_data = data[symbol].dropna(subset=["Close"])
                    if len(sector_data) >= 1:
                        current_price = float(sector_data["Close"].iloc[-1])
                        
                        if len(sector_data) >= 2:
                            prev_close = float(sector_data["Close"].iloc[-2])
                        else:
                            prev_close = float(sector_data["Open"].iloc[-1])

                        change = current_price - prev_close
                        change_percent = (change / prev_close) * 100 if prev_close != 0 else 0.0

                        sectors_result.append({
                            "name": sector["name"],
                            "symbol": sector["symbol"],
                            "sector": sector["sector"],
                            "price": round(current_price, 2),
                            "change": round(change, 2),
                            "changePercent": round(change_percent, 2),
                            "status": "available",
                            "topStocks": sector["topStocks"],
                        })
                        continue
                
                # Fallback if specific symbol was not retrieved
                sectors_result.append({
                    "name": sector["name"],
                    "symbol": sector["symbol"],
                    "sector": sector["sector"],
                    "price": None,
                    "change": None,
                    "changePercent": None,
                    "status": "unavailable",
                    "topStocks": sector["topStocks"],
                })

            except Exception as error:
                sectors_result.append({
                    "name": sector["name"],
                    "symbol": sector["symbol"],
                    "sector": sector["sector"],
                    "price": None,
                    "change": None,
                    "changePercent": None,
                    "status": "unavailable",
                    "topStocks": sector["topStocks"],
                })

        return {
            "count": len(sectors_result),
            "sectors": sectors_result,
        }
