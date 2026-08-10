/**
 * Product & Health Controllers
 */

const productModel = require('../models/productModel');

/**
 * Health check handler
 * GET /api/health
 */
function getHealth(req, res) {
  res.status(200).json({
    success: true,
    status: 'ok',
    service: 'Product Review System (PRS) API',
    version: '1.0.0',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString()
  });
}

/**
 * Get categories
 * GET /api/categories
 */
function getCategories(req, res) {
  try {
    const categories = productModel.getCategories();
    res.status(200).json({
      success: true,
      count: categories.length,
      data: categories
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve categories'
    });
  }
}

/**
 * Get products (with optional filtering by category, search keyword, and featured flag)
 * GET /api/products
 */
function getProducts(req, res) {
  try {
    const { category, search, featured } = req.query;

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

    if (featured === 'true' || featured === '1') {
      products = products.filter((p) => p.featured === true);
    }

    res.status(200).json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve products'
    });
  }
}

/**
 * Get single product by ID
 * GET /api/products/:id
 */
function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = productModel.getProductById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: `Product with ID '${id}' not found`
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve product details'
    });
  }
}

module.exports = {
  getHealth,
  getCategories,
  getProducts,
  getProductById
};
