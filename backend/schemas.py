from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class ReviewItem(BaseModel):
    id: Optional[str] = None
    author: Optional[str] = "Anonymous"
    rating: Optional[float] = None
    title: Optional[str] = None
    text: str
    date: Optional[str] = None

class AnalysisRequest(BaseModel):
    reviews: List[ReviewItem]
    product_name: Optional[str] = "Product"

class SentimentOverview(BaseModel):
    overall_sentiment: str = Field(description="Positive, Mixed, Negative, or Neutral")
    score: float = Field(description="Score from 0.0 to 100.0")
    positive_count: int
    negative_count: int
    neutral_count: int
    total_reviews: int

class AnalysisResponse(BaseModel):
    product_name: str
    sentiment: SentimentOverview
    positive_points: List[str]
    negative_points: List[str]
    common_issues: List[str]
    summary: str
    key_metrics: Dict[str, Any] = Field(default_factory=dict)
