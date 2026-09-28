# ProductReviewExtension 🚀

A modern, clean, end-to-end AI Product Review Analysis application consisting of a React + Vite demo store, a Chrome Manifest V3 browser extension with a modular adapter architecture, and a Python FastAPI backend for intelligent review analysis.

---

## 📁 Project Architecture

```text
ProductReviewExtension/
├── demo-store/        # Modern React + Vite shopping website demo
├── extension/         # Chrome Manifest V3 browser extension (with modular adapters)
└── backend/           # FastAPI backend with rule-based AI review analyzer
```

---

## 🛠️ Step-by-Step Setup Instructions

### 1. Backend Setup (FastAPI)

1. Open terminal and navigate to the `backend` directory:
   ```bash
   cd backend
   ```

2. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Start the FastAPI backend server:
   ```bash
   python main.py
   ```
   * Or run via uvicorn directly:
     ```bash
     uvicorn main:app --reload --port 8000
     ```

4. Verify server health:
   - Server running at: `http://127.0.0.1:8000`
   - API Docs: `http://127.0.0.1:8000/docs`
   - Health check: `http://127.0.0.1:8000/api/health`

---

### 2. Demo Store Setup (React + Vite)

1. Open a new terminal tab and navigate to `demo-store`:
   ```bash
   cd demo-store
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the Vite dev server:
   ```bash
   npm run dev
   ```

4. Open `http://localhost:5173` in your browser to view the demo e-commerce store.

---

### 3. Chrome Extension Installation (Developer Mode)

1. Open Google Chrome and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked** in the top-left menu.
4. Select the `extension/` folder from this repository (`ProductReviewExtension/extension`).
5. Pin the **AI Product Review Analyzer** extension to your Chrome toolbar.

---

## 🧪 End-to-End Testing Workflow

1. **Launch Backend**: Ensure `http://127.0.0.1:8000` is running.
2. **Launch Demo Store**: Ensure `http://localhost:5173` is running.
3. **Open Product Page**: Visit `http://localhost:5173` in Google Chrome.
4. **Test Content Script Injection**:
   - Notice the **"Analyze Reviews with AI"** button automatically injected near the Customer Reviews section.
   - Notice the floating **"AI Review Insights"** trigger badge at the bottom-right corner.
5. **Test In-Page Modal**: Click **Analyze Reviews with AI** on the page. The modal will extract reviews from DOM, send them to FastAPI backend, and render overall sentiment, positive points, negative points, common issues, and an executive summary.
6. **Test Chrome Extension Popup**: Click the extension icon in the Chrome toolbar. The extension detects product reviews on the active page, allows one-click analysis, and displays structured insights in the popup window.

---

## 🧩 Modular Analysis & Adapter System

- **Website Adapters**: Built with an `AdapterRegistry` pattern (`DemoStoreAdapter`, `GenericAdapter`). Additional custom adapters (e.g. Amazon, eBay, Shopify) can be added cleanly in `extension/content/adapters/`.
- **Backend Analyzer**: Built with `BaseReviewAnalyzer` abstract class (`RuleBasedAnalyzer` default, `HuggingFaceAnalyzer` extension stub ready for transformer integration).
