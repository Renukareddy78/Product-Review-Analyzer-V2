/**
 * Extension Background Service Worker (Manifest V3)
 */

chrome.runtime.onInstalled.addListener(() => {
  console.log("[ProductReviewExtension] AI Product Review Analyzer Extension Installed.");
});

// Listener for background messaging if needed
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'PING') {
    sendResponse({ status: 'PONG', time: new Date().toISOString() });
  }
  return true;
});
