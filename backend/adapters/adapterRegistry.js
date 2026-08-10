/**
 * Marketplace Adapter Registry
 * Orchestrates and aggregates offers/reviews across all registered marketplace providers.
 */

const AmazonAdapter = require('./amazonAdapter');
const FlipkartAdapter = require('./flipkartAdapter');
const MeeshoAdapter = require('./meeshoAdapter');

class AdapterRegistry {
  constructor() {
    this.adapters = new Map();
    this._initializeDefaultAdapters();
  }

  _initializeDefaultAdapters() {
    this.register(new AmazonAdapter());
    this.register(new FlipkartAdapter());
    this.register(new MeeshoAdapter());
  }

  /**
   * Register a new marketplace adapter
   * @param {BaseAdapter} adapter
   */
  register(adapter) {
    if (!adapter || !adapter.providerId) {
      throw new Error('Invalid adapter: missing providerId');
    }
    this.adapters.set(adapter.providerId.toLowerCase(), adapter);
  }

  /**
   * Get an adapter by its provider ID
   * @param {string} providerId - "amazon", "flipkart", "meesho"
   * @returns {BaseAdapter|null}
   */
  getAdapter(providerId) {
    if (!providerId) return null;
    return this.adapters.get(String(providerId).toLowerCase().trim()) || null;
  }

  /**
   * Return all registered adapters
   * @returns {BaseAdapter[]}
   */
  getAllAdapters() {
    return Array.from(this.adapters.values());
  }

  /**
   * Query all registered providers concurrently for a product
   * Safely handles individual adapter failures with Promise.allSettled
   * @param {Object} product
   * @returns {Promise<Array<Object>>} normalized offers array
   */
  async getAllOffers(product) {
    if (!product) return [];

    const adapters = this.getAllAdapters();
    const results = await Promise.allSettled(
      adapters.map((adapter) => adapter.getOffers(product))
    );

    const offers = [];
    results.forEach((res, idx) => {
      const adapter = adapters[idx];
      if (res.status === 'fulfilled' && res.value) {
        offers.push(res.value);
      } else {
        // Fallback for failed adapter
        console.warn(`[AdapterRegistry] Provider ${adapter.providerId} failed: ${res.reason}`);
        offers.push(adapter.normalizeOffer(null));
      }
    });

    return offers;
  }

  /**
   * Aggregate reviews across all marketplace providers for a product
   * @param {Object} product
   * @returns {Promise<Object>}
   */
  async getAllReviews(product) {
    if (!product) return { providers: [], allReviews: [] };

    const adapters = this.getAllAdapters();
    const results = await Promise.allSettled(
      adapters.map((adapter) => adapter.getReviews(product))
    );

    const providersData = [];
    const allReviews = [];

    results.forEach((res, idx) => {
      const adapter = adapters[idx];
      if (res.status === 'fulfilled' && res.value) {
        providersData.push(res.value);
        if (Array.isArray(res.value.reviews)) {
          allReviews.push(...res.value.reviews);
        }
      }
    });

    return {
      providers: providersData,
      allReviews
    };
  }

  /**
   * Find the best price deal among available offers
   * @param {Array<Object>} offers
   */
  getBestOffer(offers = []) {
    const validOffers = offers.filter((o) => o && o.price > 0 && o.availability === 'in_stock');
    if (validOffers.length === 0) {
      return offers[0] || null;
    }
    return validOffers.reduce((best, current) => (current.price < best.price ? current : best), validOffers[0]);
  }
}

// Singleton registry instance
const adapterRegistry = new AdapterRegistry();

module.exports = adapterRegistry;
module.exports.AdapterRegistry = AdapterRegistry;
