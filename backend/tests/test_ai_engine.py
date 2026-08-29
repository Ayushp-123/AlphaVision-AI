import unittest
from app.ai.engine import AIResearchEngine


class TestAIResearchEngine(unittest.TestCase):
    def setUp(self):
        self.engine = AIResearchEngine()

    def test_extract_symbol_from_query(self):
        # Direct keyword match
        sym1 = self.engine.extract_symbol_from_query("Why is Reliance bullish?")
        self.assertEqual(sym1, "RELIANCE.NS")

        # Mentioning TCS
        sym2 = self.engine.extract_symbol_from_query("Analyze TCS momentum and MACD")
        self.assertEqual(sym2, "TCS.NS")

        # Explicit ticker with .NS
        sym3 = self.engine.extract_symbol_from_query("What is happening with HDFCBANK.NS?")
        self.assertEqual(sym3, "HDFCBANK.NS")

        # No stock mentioned
        sym4 = self.engine.extract_symbol_from_query("What does RSI indicator mean?")
        self.assertIsNone(sym4)

    def test_classify_query_category(self):
        cat1 = self.engine.classify_query_category("Why is Reliance bullish?", "RELIANCE.NS")
        self.assertEqual(cat1, "stock_deep_dive")

        cat2 = self.engine.classify_query_category("Explain RSI 14 and MACD", None)
        self.assertEqual(cat2, "indicator_explainer")

        cat3 = self.engine.classify_query_category("How is Banking sector performing?", None)
        self.assertEqual(cat3, "sector_analysis")

        cat4 = self.engine.classify_query_category("What is the general Indian market outlook?", None)
        self.assertEqual(cat4, "general_market")

    def test_indicator_query_synthesis(self):
        report = self.engine.analyze_indicator_query("Explain RSI 14 indicator")
        self.assertEqual(report["category"], "indicator_explainer")
        self.assertIn("RSI", report["executiveThesis"])
        self.assertGreater(len(report["keyDrivers"]), 0)
        self.assertIn("bullScenario", report)
        self.assertIn("bearScenario", report)
        self.assertGreater(len(report["riskFactors"]), 0)


if __name__ == "__main__":
    unittest.main()
