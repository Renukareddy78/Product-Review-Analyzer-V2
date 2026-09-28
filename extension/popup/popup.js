document.addEventListener('DOMContentLoaded', async () => {
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const productNameEl = document.getElementById('product-name');
  const analyzeBtn = document.getElementById('analyze-btn');

  const loadingState = document.getElementById('loading-state');
  const errorState = document.getElementById('error-state');
  const errorMsg = document.getElementById('error-msg');
  const retryBtn = document.getElementById('retry-btn');
  const resultsContainer = document.getElementById('results-container');

  const sentimentBadge = document.getElementById('sentiment-badge');
  const posCount = document.getElementById('pos-count');
  const negCount = document.getElementById('neg-count');
  const totalCount = document.getElementById('total-count');
  const summaryText = document.getElementById('summary-text');
  const positiveList = document.getElementById('positive-list');
  const negativeList = document.getElementById('negative-list');
  const issuesList = document.getElementById('issues-list');

  let extractedReviews = [];
  let currentProductName = "Product";

  async function detectPage() {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab) {
        setStatus(false, "No active tab found");
        return;
      }

      chrome.tabs.sendMessage(tab.id, { action: 'EXTRACT_REVIEWS' }, (response) => {
        if (chrome.runtime.lastError || !response || !response.success) {
          setStatus(false, "Product review page not detected");
          productNameEl.textContent = tab.title || "Unknown Page";
          analyzeBtn.disabled = true;
          return;
        }

        extractedReviews = response.reviews || [];
        currentProductName = response.productName || "Product";

        setStatus(true, `${extractedReviews.length} reviews detected`);
        productNameEl.textContent = currentProductName;
        analyzeBtn.disabled = extractedReviews.length === 0;
      });
    } catch (err) {
      console.error("Popup detect error:", err);
      setStatus(false, "Error reading page DOM");
    }
  }

  function setStatus(active, text) {
    if (active) {
      statusDot.className = "dot active";
    } else {
      statusDot.className = "dot inactive";
    }
    statusText.textContent = text;
  }

  async function performAnalysis() {
    hideAllViews();
    loadingState.classList.remove('hidden');

    if (extractedReviews.length === 0) {
      showError("No reviews available to analyze on current page.");
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: currentProductName,
          reviews: extractedReviews
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.detail || `Server error ${response.status}`);
      }

      const data = await response.json();
      renderResults(data);
    } catch (err) {
      console.error("API Error:", err);
      showError(err.message || "Failed to connect to FastAPI backend at http://127.0.0.1:8000.");
    } finally {
      loadingState.classList.add('hidden');
    }
  }

  function renderResults(data) {
    resultsContainer.classList.remove('hidden');

    // Sentiment badge
    sentimentBadge.textContent = `${data.sentiment.overall_sentiment} (${data.sentiment.score}%)`;
    sentimentBadge.className = `badge ${data.sentiment.overall_sentiment.toLowerCase()}`;

    posCount.textContent = data.sentiment.positive_count;
    negCount.textContent = data.sentiment.negative_count;
    totalCount.textContent = data.sentiment.total_reviews;

    // Summary
    summaryText.textContent = data.summary;

    // Positive points
    positiveList.innerHTML = '';
    data.positive_points.forEach(pt => {
      const li = document.createElement('li');
      li.innerHTML = `<span style="color:#34d399;">•</span> <span>${pt}</span>`;
      positiveList.appendChild(li);
    });

    // Negative points
    negativeList.innerHTML = '';
    data.negative_points.forEach(pt => {
      const li = document.createElement('li');
      li.innerHTML = `<span style="color:#fca5a5;">•</span> <span>${pt}</span>`;
      negativeList.appendChild(li);
    });

    // Common issues
    issuesList.innerHTML = '';
    data.common_issues.forEach(issue => {
      const span = document.createElement('span');
      span.textContent = issue;
      issuesList.appendChild(span);
    });
  }

  function showError(msg) {
    hideAllViews();
    errorMsg.textContent = msg;
    errorState.classList.remove('hidden');
  }

  function hideAllViews() {
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    resultsContainer.classList.add('hidden');
  }

  analyzeBtn.addEventListener('click', performAnalysis);
  retryBtn.addEventListener('click', performAnalysis);

  // Initial detection
  detectPage();
});
