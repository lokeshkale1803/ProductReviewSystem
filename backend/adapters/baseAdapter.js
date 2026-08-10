/**
 * Base Marketplace Provider Adapter
 * Defines the standard contract and normalization logic for marketplace adapters.
 */

class BaseAdapter {
  constructor(providerId, providerName, defaultCurrency = 'INR') {
    if (new.target === BaseAdapter) {
      throw new TypeError('Cannot construct BaseAdapter instances directly');
    }
    this.providerId = providerId;
    this.providerName = providerName;
    this.defaultCurrency = defaultCurrency;
  }

  /**
   * Normalizes raw marketplace offer data into standard contract
   * @param {Object} rawOffer
   * @returns {Object} normalized offer
   */
  normalizeOffer(rawOffer = {}) {
    if (!rawOffer || typeof rawOffer !== 'object') {
      return {
        provider: this.providerId,
        providerName: this.providerName,
        price: 0,
        currency: this.defaultCurrency,
        rating: 0,
        reviewCount: 0,
        feedback: [],
        url: '#',
        availability: 'out_of_stock'
      };
    }

    const price = typeof rawOffer.price === 'number' 
      ? rawOffer.price 
      : (parseFloat(String(rawOffer.price).replace(/[^0-9.]/g, '')) || 0);

    const rating = typeof rawOffer.rating === 'number'
      ? rawOffer.rating
      : (parseFloat(String(rawOffer.rating).replace(/[^0-9.]/g, '')) || 0);

    let feedback = [];
    if (Array.isArray(rawOffer.feedback)) {
      feedback = rawOffer.feedback.map((f) => String(f).trim()).filter(Boolean);
    } else if (rawOffer.feedback) {
      feedback = [String(rawOffer.feedback).trim()];
    }

    const reviewCount = typeof rawOffer.reviewCount === 'number'
      ? rawOffer.reviewCount
      : (feedback.length > 0 ? feedback.length : 1);

    return {
      provider: this.providerId,
      providerName: this.providerName,
      price,
      currency: rawOffer.currency || this.defaultCurrency,
      rating: Number(rating.toFixed(1)),
      reviewCount,
      feedback,
      url: rawOffer.url || '#',
      availability: rawOffer.availability || (price > 0 ? 'in_stock' : 'out_of_stock')
    };
  }

  /**
   * Extract raw offer from a product record matching this provider
   * @param {Object} product
   */
  extractRawOffer(product) {
    if (!product || typeof product !== 'object') return null;
    const offers = product.initialMarketplaceOffers || [];
    return offers.find((o) => o && o.provider && o.provider.toLowerCase() === this.providerId.toLowerCase()) || null;
  }

  /**
   * Abstract methods to be implemented by subclasses
   */
  async getOffers(product) {
    throw new Error('Method getOffers() must be implemented by subclass');
  }

  async getProductDetails(product) {
    throw new Error('Method getProductDetails() must be implemented by subclass');
  }

  async getReviews(product) {
    throw new Error('Method getReviews() must be implemented by subclass');
  }
}

module.exports = BaseAdapter;
