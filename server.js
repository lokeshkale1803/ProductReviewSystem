/**
 * Main Server Entry Point
 * Product Review System (PRS)
 */

const express = require('express');
const path = require('path');
const cors = require('cors');

const { PORT, API_PREFIX } = require('./backend/config/constants');
const healthRoutes = require('./backend/routes/healthRoutes');
const productRoutes = require('./backend/routes/productRoutes');
const comparisonRoutes = require('./backend/routes/comparisonRoutes');
const recommendationRoutes = require('./backend/routes/recommendationRoutes');
const { notFoundHandler, globalErrorHandler } = require('./backend/middleware/errorHandler');

const app = express();

// ==========================================
// 1. Core Middleware
// ==========================================
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Simple non-intrusive request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (process.env.NODE_ENV !== 'test') {
      console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} (${duration}ms)`);
    }
  });
  next();
});

// ==========================================
// 2. Static Frontend Serving
// ==========================================
// Serves all existing HTML, CSS, JavaScript, and Image assets from project root
app.use(express.static(path.join(__dirname, '.')));

// ==========================================
// 3. API Routes Mounting
// ==========================================
app.use(API_PREFIX, healthRoutes);
app.use(API_PREFIX, productRoutes);
app.use(API_PREFIX, comparisonRoutes);
app.use(API_PREFIX, recommendationRoutes);

// ==========================================
// 4. Error Handling
// ==========================================
app.use(notFoundHandler);
app.use(globalErrorHandler);

// ==========================================
// 5. Server Startup
// ==========================================
let server;
if (require.main === module) {
  server = app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`🚀 PRS Server running on: http://localhost:${PORT}`);
    console.log(`📦 Health Endpoint:       http://localhost:${PORT}/api/health`);
    console.log(`🛍️ Products Endpoint:     http://localhost:${PORT}/api/products`);
    console.log(`📂 Categories Endpoint:   http://localhost:${PORT}/api/categories`);
    console.log(`🌐 Static Web Frontend:   http://localhost:${PORT}/index.html`);
    console.log('====================================================');
  });
}

module.exports = app;
module.exports.server = server;
