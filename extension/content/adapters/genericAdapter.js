/**
 * Generic E-Commerce Adapter Fallback
 * Scrapes common e-commerce review patterns from Amazon, eBay, Shopify, etc.
 */
class GenericAdapter extends window.BaseAdapter {
  constructor() {
    super("GenericAdapter");
  }

  canHandle(url, doc) {
    // Generic fallback handles any website
    return true;
  }

  getProductName(doc) {
    const h1 = doc.querySelector('h1');
    if (h1) return h1.textContent.trim();
    return doc.title.split('-')[0].trim() || "Product";
  }

  extractReviews(doc) {
    const reviews = [];
    const selectors = [
      '.review', '.review-item', '.user-review', '[itemprop="review"]',
      '.comment-item', '.product-review', '.feedback-item'
    ];

    let nodes = [];
    for (const selector of selectors) {
      const found = doc.querySelectorAll(selector);
      if (found.length > 0) {
        nodes = Array.from(found);
        break;
      }
    }

    nodes.forEach((node, idx) => {
      const text = node.textContent.trim();
      if (text.length > 20) {
        reviews.push({
          id: `gen-rev-${idx + 1}`,
          author: "Customer",
          rating: 4,
          title: "",
          text: text.substring(0, 500),
          date: ""
        });
      }
    });

    return reviews;
  }

  injectAnalyzeButton(doc, onAnalyzeClick) {
    const h2s = doc.querySelectorAll('h2, h3');
    let reviewHeading = null;
    for (const h of h2s) {
      if (h.textContent.toLowerCase().includes('review') || h.textContent.toLowerCase().includes('feedback')) {
        reviewHeading = h;
        break;
      }
    }

    if (!reviewHeading) return false;
    if (doc.querySelector('#ext-generic-btn-container')) return true;

    const container = doc.createElement('div');
    container.id = 'ext-generic-btn-container';
    container.style.cssText = 'margin: 12px 0;';

    const btn = doc.createElement('button');
    btn.textContent = '✨ Analyze Reviews with AI';
    btn.style.cssText = 'background: #6366f1; color: white; padding: 10px 18px; border-radius: 8px; font-weight: bold; border: none; cursor: pointer;';
    btn.addEventListener('click', onAnalyzeClick);

    container.appendChild(btn);
    reviewHeading.parentNode.insertBefore(container, reviewHeading.nextSibling);
    return true;
  }
}

window.GenericAdapter = GenericAdapter;
