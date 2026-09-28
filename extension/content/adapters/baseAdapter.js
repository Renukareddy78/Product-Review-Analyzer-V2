/**
 * Abstract Base Adapter for E-Commerce Websites
 * Provides standard interface for page detection, DOM extraction, and button injection.
 */
class BaseAdapter {
  constructor(name) {
    this.name = name || "BaseAdapter";
  }

  /**
   * Check if this adapter can handle the current page.
   * @param {string} url 
   * @param {Document} doc 
   * @returns {boolean}
   */
  canHandle(url, doc) {
    return false;
  }

  /**
   * Extract product title from page DOM.
   * @param {Document} doc 
   * @returns {string}
   */
  getProductName(doc) {
    return doc.title || "Product";
  }

  /**
   * Extract reviews array from page DOM.
   * @param {Document} doc 
   * @returns {Array<{id: string, author: string, rating: number, title: string, text: string, date: string}>}
   */
  extractReviews(doc) {
    return [];
  }

  /**
   * Inject "Analyze Reviews" button into the webpage near customer reviews.
   * @param {Document} doc 
   * @param {Function} onAnalyzeClick 
   * @returns {boolean} True if successfully injected
   */
  injectAnalyzeButton(doc, onAnalyzeClick) {
    return false;
  }
}

// Make accessible to content script scope
window.BaseAdapter = BaseAdapter;
