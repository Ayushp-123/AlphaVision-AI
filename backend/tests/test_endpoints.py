import unittest
from fastapi.testclient import TestClient
from app.main import app


class TestAPIEndpoints(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_root_and_health(self):
        resp_root = self.client.get("/")
        self.assertEqual(resp_root.status_code, 200)
        self.assertEqual(resp_root.json()["status"], "healthy")

        resp_health = self.client.get("/health")
        self.assertEqual(resp_health.status_code, 200)
        self.assertEqual(resp_health.json()["service"], "AlphaVision AI")

    def test_market_overview(self):
        resp = self.client.get("/api/v1/stocks/market-overview")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("indices", data)
        self.assertEqual(len(data["indices"]), 3)
        symbols = [idx["symbol"] for idx in data["indices"]]
        self.assertIn("^NSEI", symbols)
        self.assertIn("^BSESN", symbols)
        self.assertIn("^NSEBANK", symbols)

    def test_market_movers(self):
        resp = self.client.get("/api/v1/stocks/market-movers?limit=3")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("gainers", data)
        self.assertIn("losers", data)
        self.assertLessEqual(len(data["gainers"]), 3)
        self.assertLessEqual(len(data["losers"]), 3)

    def test_sectors(self):
        resp = self.client.get("/api/v1/stocks/sectors")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("sectors", data)
        self.assertEqual(data["count"], 8)

    def test_stock_search(self):
        resp = self.client.get("/api/v1/stocks/search?q=INFY&limit=5")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("results", data)
        self.assertGreater(data["count"], 0)
        self.assertEqual(data["results"][0]["symbol"], "INFY.NS")

    def test_stock_batch_quotes(self):
        resp = self.client.post("/api/v1/stocks/batch-quotes", json={"symbols": ["RELIANCE.NS", "TCS.NS"]})
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("quotes", data)
        self.assertEqual(data["count"], 2)

    def test_stock_history(self):
        resp = self.client.get("/api/v1/stocks/RELIANCE.NS/history?period=5d&interval=1d")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["symbol"], "RELIANCE.NS")
        self.assertIn("data", data)
        self.assertGreater(len(data["data"]), 0)

    def test_stock_analysis(self):
        resp = self.client.get("/api/v1/stocks/RELIANCE.NS/analysis?period=1y&interval=1d")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["symbol"], "RELIANCE.NS")
        self.assertIn("latest", data)
        latest = data["latest"]
        self.assertIn("rsi_14", latest)
        self.assertIn("macd", latest)
        self.assertIn("sma_20", latest)
        self.assertIn("volatility_20", latest)

    def test_ai_suggested_prompts(self):
        resp = self.client.get("/api/v1/ai/suggested-prompts")
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn("prompts", data)
        self.assertGreater(len(data["prompts"]), 0)

    def test_ai_query(self):
        resp = self.client.post(
            "/api/v1/ai/query",
            json={
                "question": "What does RSI 14 tell me about a stock?",
                "symbol": None,
                "timeframe": "1y",
            },
        )
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertEqual(data["category"], "indicator_explainer")
        self.assertIn("executiveThesis", data)
        self.assertIn("keyDrivers", data)


if __name__ == "__main__":
    unittest.main()
