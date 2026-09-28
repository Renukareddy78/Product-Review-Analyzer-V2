(function () {
  console.log("[ProductReviewExtension] Content script initialized.");

  let activeAdapter = null;
  let shadowRoot = null;
  let modalHost = null;

  function initAdapter() {
    if (!window.AdapterRegistry) {
      console.warn("[ProductReviewExtension] AdapterRegistry not loaded yet.");
      return;
    }
    activeAdapter = window.AdapterRegistry.getAdapter(window.location.href, document);
    console.log("[ProductReviewExtension] Using Adapter:", activeAdapter.name);

    // Try injecting in-page analyze button
    activeAdapter.injectAnalyzeButton(document, triggerAnalysis);

    // Inject floating widget at bottom right corner
    injectFloatingWidget();
  }

  function injectFloatingWidget() {
    if (document.querySelector('#ext-floating-trigger')) return;

    const widget = document.createElement('div');
    widget.id = 'ext-floating-trigger';
    widget.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3z"/>
      </svg>
      <span>AI Review Insights</span>
    `;

    widget.addEventListener('click', triggerAnalysis);
    document.body.appendChild(widget);
  }

  function createShadowModal() {
    if (modalHost) return shadowRoot;

    modalHost = document.createElement('div');
    modalHost.id = 'ext-ai-modal-host';
    modalHost.style.cssText = 'position: fixed; z-index: 9999999; top: 0; left: 0; width: 100vw; height: 100vh; pointer-events: none;';
    document.body.appendChild(modalHost);

    shadowRoot = modalHost.attachShadow({ mode: 'open' });
    return shadowRoot;
  }

  async function triggerAnalysis() {
    if (!activeAdapter) {
      activeAdapter = window.AdapterRegistry.getAdapter(window.location.href, document);
    }

    const reviews = activeAdapter.extractReviews(document);
    const productName = activeAdapter.getProductName(document);

    console.log(`[ProductReviewExtension] Extracted ${reviews.length} reviews for: ${productName}`);

    showModalUI(productName);
    renderLoadingState();

    if (reviews.length === 0) {
      renderErrorState("No customer reviews could be detected on this page. Please make sure customer reviews are expanded or visible.");
      return;
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_name: productName,
          reviews: reviews
        })
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        throw new Error(errJson.detail || `Backend API returned status code ${response.status}`);
      }

      const analysisResult = await response.json();
      renderAnalysisResult(analysisResult);
    } catch (err) {
      console.error("[ProductReviewExtension] Analysis Error:", err);
      renderErrorState(err.message || "Unable to reach FastAPI backend at http://127.0.0.1:8000. Ensure server is running.");
    }
  }

  function showModalUI(productName) {
    const sr = createShadowModal();
    modalHost.style.pointerEvents = 'auto';

    sr.innerHTML = `
      <style>
        :host {
          font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .backdrop {
          position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
          background: rgba(15, 23, 42, 0.85);
          backdrop-filter: blur(10px);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; box-sizing: border-box;
        }
        .modal {
          background: #1e293b;
          color: #f8fafc;
          border: 1px solid rgba(255, 255, 255, 0.12);
          border-radius: 20px;
          width: 100%; max-width: 680px; max-height: 90vh;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.6);
          overflow: hidden; display: flex; flex-direction: column;
        }
        .header {
          padding: 20px 24px;
          border-bottom: 1px solid rgba(255,255,255,0.1);
          display: flex; align-items: center; justify-content: space-between;
          background: rgba(30, 41, 59, 0.9);
        }
        .header-title { font-size: 1.2rem; font-weight: 800; color: #fff; margin: 0; }
        .header-sub { font-size: 0.8rem; color: #94a3b8; margin: 2px 0 0 0; }
        .close-btn {
          background: rgba(255,255,255,0.1); border: none; color: #cbd5e1;
          width: 32px; height: 32px; border-radius: 50%; cursor: pointer;
          font-size: 1.2rem; font-weight: bold; display: flex; align-items: center; justify-content: center;
        }
        .close-btn:hover { background: rgba(255,255,255,0.2); color: #fff; }
        .body { padding: 24px; overflow-y: auto; display: flex; flex-direction: column; gap: 20px; }
        
        .badge {
          display: inline-block; padding: 4px 12px; border-radius: 9999px;
          font-weight: 700; font-size: 0.85rem; text-transform: uppercase;
        }
        .badge-positive { background: rgba(16, 185, 129, 0.2); color: #34d399; border: 1px solid rgba(16, 185, 129, 0.4); }
        .badge-mixed { background: rgba(245, 158, 11, 0.2); color: #fbbf24; border: 1px solid rgba(245, 158, 11, 0.4); }
        .badge-negative { background: rgba(239, 68, 68, 0.2); color: #fca5a5; border: 1px solid rgba(239, 68, 68, 0.4); }

        .section-box {
          padding: 16px; border-radius: 12px; background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        @media (max-width: 600px) { .grid-2 { grid-template-columns: 1fr; } }
        
        .list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 8px; }
        .list-item { font-size: 0.875rem; color: #cbd5e1; display: flex; gap: 8px; line-height: 1.5; }
        
        .tag {
          display: inline-block; padding: 4px 10px; border-radius: 6px;
          background: rgba(6, 182, 212, 0.15); color: #a5f3fc; border: 1px solid rgba(6, 182, 212, 0.3);
          font-size: 0.8rem; font-weight: 600; margin: 4px 4px 0 0;
        }

        .spinner {
          width: 36px; height: 36px; border: 3px solid rgba(255,255,255,0.1);
          border-top-color: #06b6d4; border-radius: 50%;
          animation: spin 1s linear infinite; margin: 20px auto;
        }
        @keyframes spin { 100% { transform: rotate(360deg); } }
      </style>

      <div class="backdrop" id="modal-backdrop">
        <div class="modal">
          <div class="header">
            <div>
              <h3 class="header-title">✨ AI Review Insights</h3>
              <p class="header-sub">${productName}</p>
            </div>
            <button class="close-btn" id="modal-close">&times;</button>
          </div>
          <div class="body" id="modal-body">
            <!-- Dynamic State Content -->
          </div>
        </div>
      </div>
    `;

    sr.querySelector('#modal-close').addEventListener('click', closeModalUI);
    sr.querySelector('#modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') closeModalUI();
    });
  }

  function closeModalUI() {
    if (modalHost) {
      modalHost.style.pointerEvents = 'none';
      if (shadowRoot) shadowRoot.innerHTML = '';
    }
  }

  function renderLoadingState() {
    if (!shadowRoot) return;
    const body = shadowRoot.querySelector('#modal-body');
    body.innerHTML = `
      <div style="text-align: center; padding: 30px 0;">
        <div class="spinner"></div>
        <h4 style="margin: 10px 0 4px 0; color: #fff;">Analyzing Product Reviews...</h4>
        <p style="color: #94a3b8; font-size: 0.875rem; margin: 0;">Extracting sentiment, positive points, negative points, and key issues</p>
      </div>
    `;
  }

  function renderErrorState(errorMessage) {
    if (!shadowRoot) return;
    const body = shadowRoot.querySelector('#modal-body');
    body.innerHTML = `
      <div style="padding: 20px; border-radius: 12px; background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.3); color: #fca5a5;">
        <h4 style="margin: 0 0 8px 0; font-size: 1rem; color: #f87171;">⚠️ Analysis Error</h4>
        <p style="margin: 0 0 16px 0; font-size: 0.875rem; line-height: 1.5; color: #fca5a5;">${errorMessage}</p>
        <button id="modal-retry-btn" style="background: #ef4444; color: white; border: none; padding: 8px 16px; border-radius: 8px; font-weight: bold; cursor: pointer;">
          Retry Analysis
        </button>
      </div>
    `;
    shadowRoot.querySelector('#modal-retry-btn')?.addEventListener('click', triggerAnalysis);
  }

  function renderAnalysisResult(data) {
    if (!shadowRoot) return;
    const body = shadowRoot.querySelector('#modal-body');

    const sentimentClass = 
      data.sentiment.overall_sentiment === 'Positive' ? 'badge-positive' :
      data.sentiment.overall_sentiment === 'Negative' ? 'badge-negative' : 'badge-mixed';

    body.innerHTML = `
      <!-- Overall Sentiment Badge & Counts -->
      <div class="section-box" style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
        <div>
          <span style="font-size: 0.75rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">Overall Sentiment</span>
          <div style="margin-top: 4px;">
            <span class="badge ${sentimentClass}">${data.sentiment.overall_sentiment} (${data.sentiment.score}%)</span>
          </div>
        </div>
        <div style="display: flex; gap: 16px; font-size: 0.85rem;">
          <div style="text-align: center;">
            <span style="color: #34d399; font-weight: 800; font-size: 1.1rem; display: block;">${data.sentiment.positive_count}</span>
            <span style="color: #94a3b8;">Positive</span>
          </div>
          <div style="text-align: center;">
            <span style="color: #fca5a5; font-weight: 800; font-size: 1.1rem; display: block;">${data.sentiment.negative_count}</span>
            <span style="color: #94a3b8;">Negative</span>
          </div>
          <div style="text-align: center;">
            <span style="color: #38bdf8; font-weight: 800; font-size: 1.1rem; display: block;">${data.sentiment.total_reviews}</span>
            <span style="color: #94a3b8;">Analyzed</span>
          </div>
        </div>
      </div>

      <!-- Executive Summary -->
      <div>
        <h4 style="margin: 0 0 6px 0; font-size: 0.95rem; color: #fff;">Executive AI Summary</h4>
        <p style="margin: 0; font-size: 0.9rem; color: #cbd5e1; background: rgba(0,0,0,0.25); padding: 12px; border-radius: 8px; line-height: 1.6;">
          ${data.summary}
        </p>
      </div>

      <!-- Pros & Cons Grid -->
      <div class="grid-2">
        <div class="section-box" style="border-color: rgba(16, 185, 129, 0.3);">
          <h4 style="margin: 0 0 10px 0; font-size: 0.9rem; color: #34d399;">✓ Positive Points</h4>
          <ul class="list">
            ${data.positive_points.map(pt => `<li class="list-item"><span style="color:#34d399;">•</span> <span>${pt}</span></li>`).join('')}
          </ul>
        </div>
        <div class="section-box" style="border-color: rgba(239, 68, 68, 0.3);">
          <h4 style="margin: 0 0 10px 0; font-size: 0.9rem; color: #fca5a5;">✗ Negative Points</h4>
          <ul class="list">
            ${data.negative_points.map(pt => `<li class="list-item"><span style="color:#fca5a5;">•</span> <span>${pt}</span></li>`).join('')}
          </ul>
        </div>
      </div>

      <!-- Common Issues Tags -->
      <div class="section-box">
        <h4 style="margin: 0 0 8px 0; font-size: 0.9rem; color: #a5f3fc;">🏷️ Common Issues & Key Topics</h4>
        <div>
          ${data.common_issues.map(issue => `<span class="tag">${issue}</span>`).join('')}
        </div>
      </div>
    `;
  }

  // Handle messages from Extension Popup window
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'EXTRACT_REVIEWS') {
      if (!activeAdapter) activeAdapter = window.AdapterRegistry.getAdapter(window.location.href, document);
      const reviews = activeAdapter.extractReviews(document);
      const productName = activeAdapter.getProductName(document);
      sendResponse({
        success: true,
        productName,
        reviewsCount: reviews.length,
        reviews
      });
    } else if (request.action === 'TRIGGER_ANALYSIS') {
      triggerAnalysis();
      sendResponse({ success: true });
    }
    return true;
  });

  // Run on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdapter);
  } else {
    initAdapter();
  }
})();
