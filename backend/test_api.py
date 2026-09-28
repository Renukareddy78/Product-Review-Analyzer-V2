from analyzer import RuleBasedAnalyzer
from schemas import ReviewItem

def test_analyzer():
    analyzer = RuleBasedAnalyzer()
    reviews = [
        ReviewItem(id="1", author="Marcus", rating=5, title="Astonishing ANC", text="The Active Noise Cancellation completely blocks engine noise. Crisp audio and punchy bass."),
        ReviewItem(id="2", author="Elena", rating=5, title="Ultra comfortable", text="The memory foam earpads feel like plush pillows against my ears. Seamless bluetooth pairing."),
        ReviewItem(id="3", author="Chloe", rating=5, title="Best clarity", text="Clean frequency response and soundstage balance. Worth every single dollar."),
        ReviewItem(id="4", author="Priya", rating=5, title="Flawless isolation", text="Turning on ANC instantly creates a serene cone of quiet. Outstanding quality."),
        ReviewItem(id="5", author="David", rating=2, title="Tight clamping force", text="The headband has way too tight clamping force for my head size. Carrying case is bulky.")
    ]
    
    result = analyzer.analyze(reviews, product_name="AuraSound Pro Headphones")
    
    print("\n==========================================")
    print("  FASTAPI RULE-BASED ANALYZER TEST RESULT ")
    print("==========================================")
    print("Product Name      :", result.product_name)
    print("Overall Sentiment :", result.sentiment.overall_sentiment, f"({result.sentiment.score}%)")
    print("Positive Count    :", result.sentiment.positive_count)
    print("Negative Count    :", result.sentiment.negative_count)
    print("Positive Points   :", result.positive_points)
    print("Negative Points   :", result.negative_points)
    print("Common Issues     :", result.common_issues)
    print("Executive Summary :", result.summary)
    print("Key Metrics       :", result.key_metrics)
    print("==========================================\n")
    
    assert result.sentiment.overall_sentiment == "Positive"
    assert len(result.positive_points) > 0
    assert len(result.negative_points) > 0
    print("[SUCCESS] All backend review analysis tests PASSED successfully!")

if __name__ == "__main__":
    test_analyzer()
