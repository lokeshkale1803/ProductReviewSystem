/**
 * Recommendation Controller
 * Handles GET /api/recommendations?productId=id
 */

const recommendationService = require('../services/recommendationService');

async function getRecommendations(req, res) {
  try {
    const { productId, limit } = req.query;
    const limitNum = limit ? parseInt(limit, 10) : 4;

    const recommendations = await recommendationService.getRecommendations(productId, limitNum);

    res.status(200).json({
      success: true,
      data: recommendations
    });
  } catch (err) {
    console.error('[RecommendationController Error]:', err);
    res.status(500).json({
      success: false,
      error: 'Failed to generate recommendations'
    });
  }
}

module.exports = {
  getRecommendations
};
