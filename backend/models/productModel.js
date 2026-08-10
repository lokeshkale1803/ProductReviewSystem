/**
 * Product Model / Data Access Layer (DAL)
 * Handles in-memory querying of the product catalog.
 */

const rawProducts = require('../data/products.json');
const { CATEGORIES, CATEGORY_NAMES } = require('../config/constants');

class ProductModel {
  constructor(initialData = rawProducts) {
    this.products = [...initialData];
  }

  /**
   * Return all products in the catalog
   */
  getAllProducts() {
    return this.products;
  }

  /**
   * Find product by ID
   * @param {string} id - e.g. "men-1", "women-2"
   */
  getProductById(id) {
    if (!id) return null;
    return this.products.find(
      (p) => p.id.toLowerCase() === String(id).toLowerCase().trim()
    ) || null;
  }

  /**
   * Find products by category
   * @param {string} category - "men" | "women" | "shoes" | "jeans"
   */
  getProductsByCategory(category) {
    if (!category) return [];
    const normalizedCategory = String(category).toLowerCase().trim();
    return this.products.filter(
      (p) => p.category.toLowerCase() === normalizedCategory
    );
  }

  /**
   * Search products by keyword (matches title, brand, description, category)
   * @param {string} query - search query
   */
  searchProducts(query) {
    if (!query || typeof query !== 'string' || !query.trim()) {
      return this.products;
    }
    const q = query.toLowerCase().trim();
    return this.products.filter((p) => {
      const matchTitle = p.title && p.title.toLowerCase().includes(q);
      const matchBrand = p.brand && p.brand.toLowerCase().includes(q);
      const matchDesc = p.description && p.description.toLowerCase().includes(q);
      const matchCat = p.category && p.category.toLowerCase().includes(q);
      return matchTitle || matchBrand || matchDesc || matchCat;
    });
  }

  /**
   * Get all available categories with metadata and item counts
   */
  getCategories() {
    return CATEGORIES.map((catKey) => {
      const count = this.products.filter((p) => p.category.toLowerCase() === catKey).length;
      return {
        id: catKey,
        name: CATEGORY_NAMES[catKey] || catKey,
        count
      };
    });
  }
}

// Export singleton instance for app-wide consistency
const productModel = new ProductModel();

module.exports = productModel;
module.exports.ProductModel = ProductModel;
