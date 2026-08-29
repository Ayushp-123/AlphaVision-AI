import unittest
from app.services.market_data.sectors import SectorService, NSE_SECTORS
from app.services.market_data.directory import StockDirectoryService


class TestSectorAndDirectoryServices(unittest.TestCase):
    def test_nse_sectors_definition(self):
        self.assertEqual(len(NSE_SECTORS), 8)
        symbols = [s["symbol"] for s in NSE_SECTORS]
        self.assertIn("^NSEBANK", symbols)
        self.assertIn("^CNXIT", symbols)
        self.assertIn("^CNXAUTO", symbols)

    def test_stock_directory_search(self):
        directory = StockDirectoryService()
        
        # Test empty query returns popular stocks
        popular = directory.search_stocks("", limit=5)
        self.assertGreater(popular["count"], 0)
        self.assertLessEqual(popular["count"], 5)

        # Test search by ticker
        res_rel = directory.search_stocks("RELIANCE", limit=5)
        self.assertGreater(res_rel["count"], 0)
        self.assertEqual(res_rel["results"][0]["symbol"], "RELIANCE.NS")

        # Test search by company name
        res_tcs = directory.search_stocks("Tata Consultancy", limit=5)
        self.assertGreater(res_tcs["count"], 0)
        self.assertEqual(res_tcs["results"][0]["symbol"], "TCS.NS")

        # Test search by sector
        res_bank = directory.search_stocks("Banking", limit=5)
        self.assertGreater(res_bank["count"], 0)


if __name__ == "__main__":
    unittest.main()
