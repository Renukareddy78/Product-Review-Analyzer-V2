/**
 * Adapter Registry
 * Manages registered website adapters and selects the appropriate one for the active page.
 */
class AdapterRegistry {
  constructor() {
    this.adapters = [];
    this.register(new window.DemoStoreAdapter());
    this.register(new window.GenericAdapter());
  }

  register(adapter) {
    this.adapters.push(adapter);
  }

  getAdapter(url, doc) {
    for (const adapter of this.adapters) {
      if (adapter.canHandle(url, doc)) {
        console.log(`[ReviewAnalyzerExtension] Matched Adapter: ${adapter.name}`);
        return adapter;
      }
    }
    return new window.GenericAdapter();
  }
}

window.AdapterRegistry = new AdapterRegistry();
