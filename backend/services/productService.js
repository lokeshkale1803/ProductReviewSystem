/**
 * Product Service
 * Business logic layer for aggregating product information, marketplace offers,
 * rating calculations, and search/filtering.
 */

const productModel = require('../models/productModel');
const adapterRegistry = require('../adapters/adapterRegistry');

class ProductService {
  /**
   * Enrich a base product with live marketplace summary (bestPrice, rating, offersCount)
   * @param {Object} product
   * @returns {Promise<Object>} enriched product
   */
  async enrichProductWithOffers(product) {
    if (!product) return null;
    const offers = await adapterRegistry.getAllOffers(product);
    const bestOffer = adapterRegistry.getBestOffer(offers);

    // Calculate rating summary across offers
    const ratings = offers.map((o) => o.rating).filter((r) => r > 0);
    const avgRating = ratings.length > 0
      ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
      : (product.rating || 0);

    const totalReviews = offers.reduce((sum, o) => sum + (o.reviewCount || 0), 0) || (product.reviewCount || 0);

    return {
      ...product,
      bestPrice: bestOffer ? bestOffer.price : (product.defaultPrice || 0),
      bestPriceProvider: bestOffer ? bestOffer.providerName : 'Standard',
      bestPriceUrl: bestOffer ? bestOffer.url : '#',
      averageRating: avgRating,
      totalReviews,
      offersCount: offers.length,
      offers
    };
  }

  /**
   * Get products with optional category, search, pagination, and sorting
   * @param {Object} options
   */
  async getProducts(options = {}) {
    const { category, search, featured, page, limit, sort } = options;
    let products = productModel.getAllProducts();

    if (category) {
      products = productModel.getProductsByCategory(category);
    }

    if (search) {
      const q = String(search).toLowerCase().trim();
      products = products.filter((p) => {
        const matchTitle = p.title && p.title.toLowerCase().includes(q);
        const matchBrand = p.brand && p.brand.toLowerCase().includes(q);
        const matchDesc = p.description && p.description.toLowerCase().includes(q);
        return matchTitle || matchBrand || matchDesc;
      });
    }

    if (featured === 'true' || featured === true || featured === '1') {
      products = products.filter((p) => p.featured === true);
    }

    // Enrich products with summary info
    const enrichedProducts = await Promise.all(
      products.map((p) => this.enrichProductWithOffers(p))
    );

    // Sorting
    if (sort) {
      if (sort === 'price_asc' || sort === 'price-low') {
        enrichedProducts.sort((a, b) => a.bestPrice - b.bestPrice);
      } else if (sort === 'price_desc' || sort === 'price-high') {
        enrichedProducts.sort((a, b) => b.bestPrice - a.bestPrice);
      } else if (sort === 'rating') {
        enrichedProducts.sort((a, b) => b.averageRating - a.averageRating);
      }
    }

    const totalCount = enrichedProducts.length;

    // Pagination if requested
    if (page || limit) {
      const pageNum = Math.max(1, parseInt(page, 10) || 1);
      const limitNum = Math.max(1, parseInt(limit, 10) || 10);
      const startIndex = (pageNum - 1) * limitNum;
      const paginatedData = enrichedProducts.slice(startIndex, startIndex + limitNum);

      return {
        products: paginatedData,
        pagination: {
          total: totalCount,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(totalCount / limitNum),
          hasNextPage: startIndex + limitNum < totalCount,
          hasPrevPage: pageNum > 1
        }
      };
    }

    return {
      products: enrichedProducts,
      pagination: null
    };
  }

  /**
   * Get single product with full marketplace comparison details
   * @param {string} id
   */
  async getProductById(id) {
    const product = productModel.getProductById(id);
    if (!product) return null;
    return this.enrichProductWithOffers(product);
  }

  /**
   * Get marketplace comparison offers specifically for a product
   * @param {string} id
   */
  async getProductOffers(id) {
    const product = productModel.getProductById(id);
    if (!product) return null;

    const offers = await adapterRegistry.getAllOffers(product);
    const reviewsData = await adapterRegistry.getAllReviews(product);
    const bestOffer = adapterRegistry.getBestOffer(offers);

    return {
      productId: product.id,
      productTitle: product.title,
      brand: product.brand,
      category: product.category,
      mainImage: product.mainImage,
      staticHtmlPage: product.staticHtmlPage,
      bestPrice: bestOffer ? bestOffer.price : (product.defaultPrice || 0),
      bestPriceProvider: bestOffer ? bestOffer.providerName : null,
      offers,
      reviewsSummary: reviewsData
    };
  }

  /**
   * Get categories list
   */
  getCategories() {
    return productModel.getCategories();
  }
}

const productService = new ProductService();

module.exports = productService;
module.exports.ProductService = ProductService;
