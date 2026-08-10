/**
 * Product & Category Route Definitions
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// Category endpoint
router.get('/categories', productController.getCategories);

// Product list & query endpoint
router.get('/products', productController.getProducts);

// Single product marketplace offers comparison endpoint
router.get('/products/:id/offers', productController.getProductOffers);

// Single product endpoint
router.get('/products/:id', productController.getProductById);

module.exports = router;
