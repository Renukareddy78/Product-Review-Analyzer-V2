from abc import ABC, abstractmethod
from typing import List
from schemas import ReviewItem, AnalysisResponse

class BaseReviewAnalyzer(ABC):
    """
    Abstract Base Class for review analyzers.
    Enables plug-and-play swapping between Rule-Based, HuggingFace, or LLM-backed analyzers.
    """

    @abstractmethod
    def analyze(self, reviews: List[ReviewItem], product_name: str = "Product") -> AnalysisResponse:
        """
        Analyze a list of customer reviews and return structured insights.
        """
        pass
