/**
 * Health Route Definition
 */

const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

router.get('/health', productController.getHealth);

module.exports = router;
