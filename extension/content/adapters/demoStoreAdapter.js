/**
 * Demo Store Custom Adapter
 * Specifically handles TechVerse Demo Store pages.
 */
class DemoStoreAdapter extends window.BaseAdapter {
  constructor() {
    super("DemoStoreAdapter");
  }

  canHandle(url, doc) {
    const isLocalhost = url.includes("5173") || url.includes("localhost") || url.includes("127.0.0.1");
    const hasDemoElements = !!(doc.querySelector('[data-reviews-container]') || doc.querySelector('.review-card') || doc.querySelector('[data-product-title]'));
    return isLocalhost || hasDemoElements;
  }

  getProductName(doc) {
    const titleEl = doc.querySelector('[data-product-title]') || doc.querySelector('.product-title') || doc.querySelector('h1');
    return titleEl ? titleEl.textContent.trim() : "AuraSound Pro Headphones";
  }

  extractReviews(doc) {
    const reviews = [];
    const reviewCards = doc.querySelectorAll('.review-card, [data-review-card]');

    reviewCards.forEach((card, idx) => {
      const authorEl = card.querySelector('.review-author, [data-review-author]');
      const ratingEl = card.querySelector('.review-rating, [data-review-rating]');
      const titleEl = card.querySelector('.review-title, [data-review-title]');
      const textEl = card.querySelector('.review-text, [data-review-text]');
      const dateEl = card.querySelector('.review-date, [data-review-date]');

      const author = authorEl ? authorEl.textContent.trim() : "Verified Customer";
      
      let rating = 5;
      if (ratingEl) {
        const attrRating = ratingEl.getAttribute('data-review-rating');
        if (attrRating) {
          rating = parseFloat(attrRating);
        } else {
          const ratingMatch = ratingEl.textContent.match(/(\d(\.\d)?)\s*\/\s*5/);
          if (ratingMatch) rating = parseFloat(ratingMatch[1]);
        }
      }

      const title = titleEl ? titleEl.textContent.trim() : "";
      const text = textEl ? textEl.textContent.trim() : card.textContent.trim();
      const date = dateEl ? dateEl.textContent.trim() : "";

      if (text.length > 5) {
        reviews.push({
          id: `demo-rev-${idx + 1}`,
          author,
          rating,
          title,
          text,
          date
        });
      }
    });

    return reviews;
  }

  injectAnalyzeButton(doc, onAnalyzeClick) {
    // Look for customer reviews section header
    const reviewsSection = doc.querySelector('#reviews-section') || doc.querySelector('[data-reviews-container]')?.parentElement;
    if (!reviewsSection) return false;

    // Check if extension button already injected
    if (doc.querySelector('#ext-injected-btn-container')) return true;

    const container = doc.createElement('div');
    container.id = 'ext-injected-btn-container';
    container.style.cssText = 'margin: 16px 0; display: flex; align-items: center; gap: 12px; z-index: 1000;';

    const btn = doc.createElement('button');
    btn.id = 'ext-analyze-reviews-btn';
    btn.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3z"/>
      </svg>
      <span>Analyze Reviews with AI</span>
    `;
    btn.style.cssText = `
      background: linear-gradient(135deg, #06b6d4, #6366f1);
      color: #ffffff;
      border: none;
      font-weight: 700;
      font-size: 0.95rem;
      padding: 12px 22px;
      border-radius: 12px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 4px 18px rgba(6, 182, 212, 0.4);
      transition: transform 0.2s, box-shadow 0.2s;
      font-family: system-ui, -apple-system, sans-serif;
    `;

    btn.addEventListener('mouseenter', () => {
      btn.style.transform = 'translateY(-2px)';
      btn.style.boxShadow = '0 6px 24px rgba(99, 102, 241, 0.5)';
    });

    btn.addEventListener('mouseleave', () => {
      btn.style.transform = 'none';
      btn.style.boxShadow = '0 4px 18px rgba(6, 182, 212, 0.4)';
    });

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      onAnalyzeClick();
    });

    container.appendChild(btn);

    const targetHeader = reviewsSection.querySelector('h2') || reviewsSection.firstElementChild;
    if (targetHeader) {
      targetHeader.parentNode.insertBefore(container, targetHeader.nextSibling);
      return true;
    }

    reviewsSection.prepend(container);
    return true;
  }
}

window.DemoStoreAdapter = DemoStoreAdapter;
