from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.stocks import router as stocks_router


app = FastAPI(
    title="AlphaVision AI API",
    description="AI-powered investment research and market intelligence platform.",
    version="0.1.0",
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(stocks_router)


@app.get("/")
def root():
    return {
        "name": "AlphaVision AI",
        "status": "online",
        "version": "0.1.0",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
    }