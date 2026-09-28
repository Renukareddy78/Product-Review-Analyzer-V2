import sys
from pathlib import Path
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

# Ensure local module path resolution
sys.path.append(str(Path(__file__).parent))

from schemas import AnalysisRequest, AnalysisResponse
from analyzer import RuleBasedAnalyzer

app = FastAPI(
    title="Product Review Analyzer API",
    description="Backend API for AI-assisted e-commerce product review analysis",
    version="1.0.0"
)

# Enable CORS for Chrome Extension & local frontend demo store
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Analyzer instance (Modular: can swap to HuggingFaceAnalyzer if desired)
analyzer = RuleBasedAnalyzer()

@app.get("/")
def read_root():
    return {
        "message": "Product Review Analyzer API is running.",
        "docs": "/docs",
        "health": "/api/health"
    }

@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "analyzer": analyzer.__class__.__name__,
        "version": "1.0.0"
    }

@app.post("/api/analyze", response_model=AnalysisResponse)
def analyze_reviews(payload: AnalysisRequest):
    try:
        if not payload.reviews:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="At least one review must be provided for analysis."
            )
        
        result = analyzer.analyze(payload.reviews, product_name=payload.product_name or "Product")
        return result

    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred during review analysis: {str(e)}"
        )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
