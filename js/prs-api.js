/**
 * PRS Frontend API Client
 * Provides cached, resilient access to PRS backend endpoints with automatic fallback handling.
 */

(function (global) {
  const API_BASE = '/api';

  /**
   * Check if backend API server is reachable
   * @returns {Promise<boolean>}
   */
  async function checkApiAvailable() {
    try {
      if (window.location.protocol === 'file:') return false;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${API_BASE}/health`, { signal: controller.signal });
      clearTimeout(timeoutId);
      return res.ok;
    } catch (_) {
      return false;
    }
  }

  /**
   * Fetch product list
   * @param {Object} params { category, search, featured, page, limit, sort }
   */
  async function getProducts(params = {}) {
    const origin = window.location.origin && window.location.origin !== 'null' ? window.location.origin : '';
    const url = new URL(`${origin}${API_BASE}/products`, window.location.href);
    Object.keys(params).forEach((k) => {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
        url.searchParams.append(k, params[k]);
      }
    });

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`Failed to fetch products: ${res.statusText}`);
    return await res.json();
  }

  /**
   * Fetch single product
   * @param {string} id
   */
  async function getProductById(id) {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error(`Product not found: ${id}`);
    return await res.json();
  }

  /**
   * Fetch product marketplace offers and review comparison data
   * @param {string} id
   */
  async function getProductOffers(id) {
    const res = await fetch(`${API_BASE}/products/${encodeURIComponent(id)}/offers`);
    if (!res.ok) throw new Error(`Failed to fetch offers for ${id}`);
    return await res.json();
  }

  /**
   * Compare multiple products
   * @param {string[]|string} ids
   */
  async function compareProducts(ids) {
    const idParam = Array.isArray(ids) ? ids.join(',') : ids;
    const res = await fetch(`${API_BASE}/compare?ids=${encodeURIComponent(idParam)}`);
    if (!res.ok) throw new Error(`Failed to compare products: ${res.statusText}`);
    return await res.json();
  }

  /**
   * Fetch product recommendations
   * @param {string} productId
   * @param {number} limit
   */
  async function getRecommendations(productId = '', limit = 4) {
    const url = new URL(`${window.location.origin || ''}${API_BASE}/recommendations`, window.location.href);
    if (productId) url.searchParams.append('productId', productId);
    if (limit) url.searchParams.append('limit', limit);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Failed to fetch recommendations');
    return await res.json();
  }

  /**
   * Fetch categories list
   */
  async function getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error('Failed to fetch categories');
    return await res.json();
  }

  global.PrsApi = {
    checkApiAvailable,
    getProducts,
    getProductById,
    getProductOffers,
    compareProducts,
    getRecommendations,
    getCategories
  };
})(typeof window !== 'undefined' ? window : this);
