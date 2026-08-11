from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import stocks
from app.api.routes import analysis


app = FastAPI(
    title="AlphaVision AI",
    description="AI-Powered Indian Stock Market Intelligence Platform",
    version="1.0.0",
)


# --------------------------------------------------
# CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# --------------------------------------------------
# Health Check
# --------------------------------------------------

@app.get("/")
def root():
    return {
        "message": "AlphaVision AI API is running",
        "status": "healthy",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "AlphaVision AI",
    }


# --------------------------------------------------
# API Routers
# --------------------------------------------------

app.include_router(stocks.router)
app.include_router(analysis.router)