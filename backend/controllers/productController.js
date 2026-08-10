/**
 * Product & Health Controllers
 * Handles HTTP requests, delegates to ProductService, and formats responses.
 */

const productService = require('../services/productService');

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
    const categories = productService.getCategories();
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
 * Get products (supports category, search, featured, page, limit, sort)
 * GET /api/products
 */
async function getProducts(req, res) {
  try {
    const { category, search, featured, page, limit, sort } = req.query;

    const result = await productService.getProducts({
      category,
      search,
      featured,
      page,
      limit,
      sort
    });

    const response = {
      success: true,
      count: result.products.length,
      data: result.products
    };

    if (result.pagination) {
      response.pagination = result.pagination;
    }

    res.status(200).json(response);
  } catch (err) {
    console.error('[ProductController Error]:', err);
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
async function getProductById(req, res) {
  try {
    const { id } = req.params;
    const product = await productService.getProductById(id);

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
    console.error('[ProductController Error]:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve product details'
    });
  }
}

/**
 * Get marketplace comparison offers for a product
 * GET /api/products/:id/offers
 */
async function getProductOffers(req, res) {
  try {
    const { id } = req.params;
    const offersData = await productService.getProductOffers(id);

    if (!offersData) {
      return res.status(404).json({
        success: false,
        error: `Product with ID '${id}' not found`
      });
    }

    res.status(200).json({
      success: true,
      data: offersData
    });
  } catch (err) {
    console.error('[ProductController Error]:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve product offers'
    });
  }
}

module.exports = {
  getHealth,
  getCategories,
  getProducts,
  getProductById,
  getProductOffers
};
