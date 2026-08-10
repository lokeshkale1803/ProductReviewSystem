/**
 * Comparison Controller
 * Handles GET /api/compare?ids=id1,id2
 */

const comparisonService = require('../services/comparisonService');

async function compareProducts(req, res) {
  try {
    const { ids } = req.query;

    if (!ids) {
      return res.status(400).json({
        success: false,
        error: "Query parameter 'ids' is required (e.g. ?ids=men-1,men-2)"
      });
    }

    const comparisonData = await comparisonService.compareProducts(ids);

    if (!comparisonData) {
      return res.status(404).json({
        success: false,
        error: 'None of the requested product IDs could be found for comparison'
      });
    }

    res.status(200).json({
      success: true,
      data: comparisonData
    });
  } catch (err) {
    console.error('[ComparisonController Error]:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to compare products'
    });
  }
}

module.exports = {
  compareProducts
};
