/**
 * Centralized Error & 404 Handling Middleware
 */

/**
 * Handle 404 errors for unmatched API routes
 */
function notFoundHandler(req, res, next) {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      success: false,
      error: `API route not found: ${req.method} ${req.originalUrl}`
    });
  }
  next();
}

/**
 * Global error handler for uncaught exceptions in route handlers
 */
function globalErrorHandler(err, req, res, next) {
  console.error('[PRS Server Error]:', err);

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  if (res.headersSent) {
    return next(err);
  }

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {})
  });
}

module.exports = {
  notFoundHandler,
  globalErrorHandler
};
