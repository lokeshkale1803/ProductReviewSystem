/**
 * Amazon Marketplace Provider Adapter
 */

const BaseAdapter = require('./baseAdapter');

class AmazonAdapter extends BaseAdapter {
  constructor() {
    super('amazon', 'Amazon', 'INR');
  }

  /**
   * Retrieve normalized offer for a product
   * @param {Object} product
   * @returns {Promise<Object>}
   */
  async getOffers(product) {
    try {
      if (!product) return this.normalizeOffer(null);
      const raw = this.extractRawOffer(product);
      if (!raw) {
        // Fallback: create reasonable mock offer from default product data
        return this.normalizeOffer({
          price: product.defaultPrice || 0,
          rating: product.rating || 4.2,
          feedback: ['Verified Amazon Purchase', 'Good packaging', 'Fast Prime delivery'],
          url: product.staticHtmlPage ? `https://www.amazon.in/dp/${product.id}` : '#',
          availability: 'in_stock'
        });
      }
      return this.normalizeOffer(raw);
    } catch (err) {
      console.error(`[AmazonAdapter Error]: ${err.message}`);
      return this.normalizeOffer(null);
    }
  }

  /**
   * Retrieve provider product details
   * @param {Object} product
   * @returns {Promise<Object>}
   */
  async getProductDetails(product) {
    const offer = await this.getOffers(product);
    return {
      provider: this.providerId,
      providerName: this.providerName,
      title: product ? product.title : '',
      brand: product ? product.brand : '',
      price: offer.price,
      currency: offer.currency,
      rating: offer.rating,
      availability: offer.availability,
      url: offer.url
    };
  }

  /**
   * Retrieve provider reviews
   * @param {Object} product
   * @returns {Promise<Object>}
   */
  async getReviews(product) {
    const offer = await this.getOffers(product);
    return {
      provider: this.providerId,
      providerName: this.providerName,
      rating: offer.rating,
      reviewCount: offer.reviewCount,
      reviews: offer.feedback.map((text, idx) => ({
        id: `amz-rev-${idx + 1}`,
        author: `Amazon Customer`,
        comment: text,
        verifiedPurchase: true
      }))
    };
  }
}

module.exports = AmazonAdapter;
