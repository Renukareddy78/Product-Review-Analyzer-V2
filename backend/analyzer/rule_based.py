import re
from typing import List, Dict, Tuple
from schemas import ReviewItem, AnalysisResponse, SentimentOverview
from analyzer.base import BaseReviewAnalyzer

class RuleBasedAnalyzer(BaseReviewAnalyzer):
    """
    Lightweight, high-performance rule-based review analyzer.
    Analyzes sentiment, key features, pros, cons, common issues, and generates executive summaries.
    """

    POSITIVE_WORDS = {
        'excellent', 'amazing', 'great', 'fantastic', 'superb', 'outstanding', 'love',
        'loved', 'best', 'perfect', 'awesome', 'impressive', 'good', 'crisp', 'clear',
        'comfortable', 'durable', 'worth', 'recommend', 'seamless', 'fast', 'smooth',
        'stunning', 'flawless', 'quiet', 'top-notch', 'solid', 'reliable', 'premium'
    }

    NEGATIVE_WORDS = {
        'terrible', 'horrible', 'poor', 'bad', 'disappointed', 'disappointing', 'worst',
        'broken', 'faulty', 'heavy', 'tight', 'uncomfortable', 'bulky', 'expensive',
        'overpriced', 'lag', 'flimsy', 'slow', 'returned', 'refund', 'regret', 'defective',
        'plastic', 'noisy', 'static', 'short', 'painful', 'hot', 'issue', 'issues', 'problem'
    }

    ASPECT_KEYWORDS = {
        'Sound Quality': ['sound', 'audio', 'bass', 'treble', 'clarity', 'music', 'volume', 'voice', 'soundstage'],
        'Noise Cancellation': ['anc', 'noise', 'cancellation', 'cancelling', 'isolation', 'quiet', 'background', 'ambient'],
        'Comfort & Ergonomics': ['comfort', 'comfortable', 'earpads', 'cushion', 'fit', 'tight', 'clamping', 'weight', 'heavy', 'ears', 'headband'],
        'Battery & Charging': ['battery', 'charge', 'charging', 'hours', 'life', 'power', 'usb-c'],
        'Build & Design': ['build', 'material', 'quality', 'hinge', 'plastic', 'case', 'durability', 'durable', 'look', 'design'],
        'Connectivity & App': ['bluetooth', 'connection', 'pairing', 'connect', 'app', 'latency', 'range', 'disconnect'],
        'Microphone & Calls': ['mic', 'microphone', 'call', 'calls', 'voice', 'zoom'],
        'Price & Value': ['price', 'cost', 'worth', 'value', 'expensive', 'overpriced', 'deal']
    }

    def analyze(self, reviews: List[ReviewItem], product_name: str = "Product") -> AnalysisResponse:
        if not reviews:
            return AnalysisResponse(
                product_name=product_name,
                sentiment=SentimentOverview(
                    overall_sentiment="Neutral",
                    score=50.0,
                    positive_count=0,
                    negative_count=0,
                    neutral_count=0,
                    total_reviews=0
                ),
                positive_points=["No reviews submitted for analysis."],
                negative_points=[],
                common_issues=[],
                summary="No customer reviews were provided for analysis.",
                key_metrics={"average_rating": 0.0}
            )

        pos_count = 0
        neg_count = 0
        neu_count = 0
        total_rating = 0.0
        rated_reviews_count = 0

        positive_extracted: List[str] = []
        negative_extracted: List[str] = []
        aspect_counts: Dict[str, Dict[str, int]] = {
            aspect: {'positive': 0, 'negative': 0} for aspect in self.ASPECT_KEYWORDS
        }

        for review in reviews:
            full_text = f"{review.title or ''} {review.text}".strip()
            text_lower = full_text.lower()
            tokens = re.findall(r'\b\w+\b', text_lower)

            # Rating score
            if review.rating is not None and review.rating > 0:
                total_rating += float(review.rating)
                rated_reviews_count += 1

            # Word sentiment counting
            pos_words_found = [w for w in tokens if w in self.POSITIVE_WORDS]
            neg_words_found = [w for w in tokens if w in self.NEGATIVE_WORDS]

            pos_score = len(pos_words_found)
            neg_score = len(neg_words_found)

            if review.rating is not None:
                if review.rating >= 4.0:
                    pos_score += 2
                elif review.rating <= 2.5:
                    neg_score += 2

            # Determine review polarity
            if pos_score > neg_score:
                pos_count += 1
                polarity = 'positive'
            elif neg_score > pos_score:
                neg_count += 1
                polarity = 'negative'
            else:
                neu_count += 1
                polarity = 'neutral'

            # Aspect mapping
            for aspect, keywords in self.ASPECT_KEYWORDS.items():
                if any(kw in text_lower for kw in keywords):
                    if polarity in ('positive', 'negative'):
                        aspect_counts[aspect][polarity] += 1

            # Sentence extraction for key highlights
            sentences = [s.strip() for s in re.split(r'[.!?]+', full_text) if len(s.strip()) > 15]
            for sentence in sentences:
                s_lower = sentence.lower()
                s_pos = sum(1 for w in self.POSITIVE_WORDS if w in s_lower)
                s_neg = sum(1 for w in self.NEGATIVE_WORDS if w in s_lower)

                if s_pos > s_neg and len(positive_extracted) < 5:
                    clean_s = sentence.strip(' "')
                    if clean_s not in positive_extracted:
                        positive_extracted.append(clean_s)
                elif s_neg > s_pos and len(negative_extracted) < 5:
                    clean_s = sentence.strip(' "')
                    if clean_s not in negative_extracted:
                        negative_extracted.append(clean_s)

        total_reviews = len(reviews)
        overall_score = round(((pos_count * 100) + (neu_count * 50)) / max(total_reviews, 1), 1)

        if overall_score >= 70:
            overall_label = "Positive"
        elif overall_score >= 40:
            overall_label = "Mixed"
        else:
            overall_label = "Negative"

        avg_rating = round(total_rating / rated_reviews_count, 1) if rated_reviews_count > 0 else 0.0

        # Common issues identification (aspects with highest negative mention ratio or count)
        common_issues = []
        for aspect, counts in aspect_counts.items():
            if counts['negative'] > 0:
                common_issues.append(f"{aspect} ({counts['negative']} negative mention{'s' if counts['negative'] > 1 else ''})")
        
        if not common_issues:
            common_issues = ["No prevalent negative issues detected across current customer reviews."]

        # Ensure fallback key points if sentence extraction yielded few
        if not positive_extracted:
            positive_extracted = ["Customers generally appreciate the overall product experience."]
        if not negative_extracted:
            negative_extracted = ["No major recurring flaws highlighted in the sample reviews."]

        # Generate summary
        summary = (
            f"Based on an analysis of {total_reviews} customer reviews, {product_name} received a "
            f"predominantly {overall_label.lower()} response ({pos_count} positive, {neu_count} neutral, {neg_count} negative). "
        )
        if avg_rating > 0:
            summary += f"The average customer rating stands at {avg_rating} out of 5 stars. "

        if pos_count >= neg_count:
            summary += "Key praised aspects include sound performance and overall build, while minor criticisms focus on specific ergonomic or accessory preferences."
        else:
            summary += "Multiple reviews expressed concerns regarding comfort, pricing, or build features."

        return AnalysisResponse(
            product_name=product_name,
            sentiment=SentimentOverview(
                overall_sentiment=overall_label,
                score=overall_score,
                positive_count=pos_count,
                negative_count=neg_count,
                neutral_count=neu_count,
                total_reviews=total_reviews
            ),
            positive_points=positive_extracted[:5],
            negative_points=negative_extracted[:5],
            common_issues=common_issues,
            summary=summary,
            key_metrics={
                "average_rating": avg_rating,
                "positive_percentage": round((pos_count / total_reviews) * 100, 1),
                "negative_percentage": round((neg_count / total_reviews) * 100, 1),
                "total_reviews_analyzed": total_reviews
            }
        )
