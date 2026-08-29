import urllib.request
import urllib.error
import json
import os

print("=" * 70)
print("ALPHAVISION AI — COMPREHENSIVE RUNTIME & END-TO-END VERIFICATION")
print("=" * 70)

# 1. Backend Verification
backend_base = "http://127.0.0.1:8000"
endpoints = [
    ("GET", "/", "Root Endpoint", None),
    ("GET", "/health", "System Health Check", None),
    ("GET", "/docs", "FastAPI OpenAPI / Swagger Documentation", None),
    ("GET", "/api/v1/stocks/market-overview", "Indian Benchmark Indices (NIFTY 50, SENSEX, BANK NIFTY)", None),
    ("GET", "/api/v1/stocks/market-movers?limit=5", "Market Movers (Top Gainers & Losers)", None),
    ("GET", "/api/v1/stocks/sectors", "Sector Intelligence (8 NSE Sectoral Indices)", None),
    ("GET", "/api/v1/stocks/search?q=RELIANCE&limit=5", "Stock Directory & Autocomplete Search", None),
    ("POST", "/api/v1/stocks/batch-quotes", "Batch Quotes & Technical Health Scoring", {"symbols": ["RELIANCE.NS", "TCS.NS", "INFY.NS"]}),
    ("GET", "/api/v1/stocks/RELIANCE.NS/history?period=5d&interval=1d", "Stock Historical Market Data (RELIANCE.NS)", None),
    ("GET", "/api/v1/stocks/RELIANCE.NS/analysis?period=1y&interval=1d", "Multi-Indicator Technical Analysis (RELIANCE.NS)", None),
    ("GET", "/api/v1/ai/suggested-prompts", "AI Research Suggested Prompt Templates", None),
    ("POST", "/api/v1/ai/query", "AI Multi-Factor Research Reasoning Query", {
        "question": "Why is Reliance showing positive momentum and what is its technical setup?",
        "symbol": "RELIANCE.NS",
        "timeframe": "1y"
    }),
]

print("\n--- 1. Testing Backend API Endpoints ---")
for method, endpoint, desc, payload in endpoints:
    url = backend_base + endpoint
    try:
        data_bytes = json.dumps(payload).encode("utf-8") if payload else None
        headers = {"User-Agent": "Mozilla/5.0"}
        if data_bytes:
            headers["Content-Type"] = "application/json"

        req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method)
        with urllib.request.urlopen(req, timeout=30) as resp:
            status = resp.getcode()
            content = resp.read()
            print(f"[PASS] {desc}")
            print(f"       {method} {endpoint} -> HTTP {status}")
            if endpoint != "/docs":
                data = json.loads(content)
                if isinstance(data, dict):
                    print(f"       Payload keys: {list(data.keys())}")
    except Exception as e:
        print(f"[FAIL] {desc} ({method} {endpoint}) -> {e}")

# 2. Frontend Server Verification
print("\n--- 2. Testing Frontend Server ---")
frontend_url = "http://127.0.0.1:5173"
try:
    req = urllib.request.Request(frontend_url)
    with urllib.request.urlopen(req, timeout=10) as resp:
        print(f"[PASS] Frontend Server Running -> HTTP {resp.getcode()}")
except Exception as e:
    print(f"[INFO] Frontend Server not currently listening on port 5173 (run 'npm run dev' in frontend directory). Detail: {e}")

# 3. Firebase Auth Project Verification
print("\n--- 3. Testing Firebase Auth Connectivity ---")
env_path = os.path.join(os.path.dirname(__file__), "..", "frontend", ".env")
firebase_key = None
if os.path.exists(env_path):
    with open(env_path, "r", encoding="utf-8") as f:
        for line in f:
            if line.startswith("VITE_FIREBASE_API_KEY="):
                firebase_key = line.strip().split("=", 1)[1].strip().strip('"').strip("'")

if firebase_key:
    fb_url = f"https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key={firebase_key}"
    fb_payload = json.dumps({
        "email": "verification_check@alphavision.ai",
        "password": "sample_check_password",
        "returnSecureToken": True
    }).encode("utf-8")
    fb_req = urllib.request.Request(fb_url, data=fb_payload, headers={"Content-Type": "application/json"})
    try:
        urllib.request.urlopen(fb_req)
    except urllib.error.HTTPError as e:
        res = json.loads(e.read().decode())
        err_msg = res.get("error", {}).get("message", "")
        if err_msg in ["EMAIL_NOT_FOUND", "INVALID_LOGIN_CREDENTIALS", "INVALID_PASSWORD"]:
            print(f"[PASS] Firebase Auth Backend Connectivity -> HTTP {e.code} ({err_msg})")
            print("       Firebase project authentication endpoint is reachable and validating requests.")
        else:
            print(f"[WARN] Firebase Auth responded with: {res}")
    except Exception as e:
        print(f"[FAIL] Firebase Auth check failed: {e}")
else:
    print("[WARN] VITE_FIREBASE_API_KEY not found in frontend/.env")

print("=" * 70)
