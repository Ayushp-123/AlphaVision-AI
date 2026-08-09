from fastapi import FastAPI

app = FastAPI(
    title="AlphaVision AI API",
    description="AI-powered investment research and market intelligence platform.",
    version="0.1.0",
)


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