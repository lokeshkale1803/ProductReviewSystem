/**
 * Recommendation Service
 * Rule-based recommendation engine for suggesting related products,
 * best-value alternatives, and category top-picks.
 */

const productService = require('./productService');

class RecommendationService {
  /**
   * Generate recommendations for a product
   * @param {string} productId
   * @param {number} limit - maximum recommendations to return (default: 4)
   */
  async getRecommendations(productId, limit = 4) {
    const targetProduct = productId ? await productService.getProductById(productId) : null;
    const allProductsResult = await productService.getProducts();
    const allProducts = allProductsResult.products || [];

    if (!targetProduct) {
      // General recommendations: top rated and featured items
      const generalRecs = [...allProducts]
        .sort((a, b) => (b.averageRating || b.rating || 0) - (a.averageRating || a.rating || 0))
        .slice(0, limit)
        .map((p) => ({
          ...p,
          recommendationReason: 'Trending & Highly Rated'
        }));

      return {
        targetProductId: null,
        count: generalRecs.length,
        recommendations: generalRecs
      };
    }

    const targetPrice = targetProduct.bestPrice || targetProduct.defaultPrice || 500;
    const targetCategory = targetProduct.category;
    const targetBrand = targetProduct.brand ? targetProduct.brand.toLowerCase() : '';

    // Filter candidates in same category excluding current product
    const categoryCandidates = allProducts.filter(
      (p) => p.id.toLowerCase() !== targetProduct.id.toLowerCase() && p.category === targetCategory
    );

    // Fallback if category has few items: include all products excluding target
    const candidatePool = categoryCandidates.length >= limit
      ? categoryCandidates
      : allProducts.filter((p) => p.id.toLowerCase() !== targetProduct.id.toLowerCase());

    // Score candidates with clear rule-based heuristic
    const scoredCandidates = candidatePool.map((candidate) => {
      let score = 0;
      let reason = 'Similar Category';

      const candidatePrice = candidate.bestPrice || candidate.defaultPrice || 500;
      const candidateRating = candidate.averageRating || candidate.rating || 4.0;
      const candidateBrand = candidate.brand ? candidate.brand.toLowerCase() : '';

      // 1. Rating weight (up to 5 points)
      score += candidateRating * 1.5;

      // 2. Same brand bonus (+2 points)
      if (candidateBrand && candidateBrand === targetBrand) {
        score += 2.0;
        reason = `Popular from ${candidate.brand}`;
      }

      // 3. Price proximity & value bonus
      const priceDiffRatio = Math.abs(candidatePrice - targetPrice) / targetPrice;
      if (priceDiffRatio <= 0.25) {
        score += 2.5;
        if (!reason.includes('Popular from')) {
          reason = candidatePrice < targetPrice ? 'Best Value Alternative' : 'Similar Price & Style';
        }
      } else if (candidatePrice < targetPrice) {
        score += 1.5;
        if (!reason.includes('Popular from')) {
          reason = 'Budget-Friendly Option';
        }
      }

      // 4. Highly rated bonus
      if (candidateRating >= 4.5) {
        score += 2.0;
        reason = 'Top Rated Choice';
      }

      return {
        product: candidate,
        score,
        reason
      };
    });

    // Sort by score descending and take top N
    scoredCandidates.sort((a, b) => b.score - a.score);
    const topRecs = scoredCandidates.slice(0, limit).map((item) => ({
      ...item.product,
      recommendationScore: Number(item.score.toFixed(2)),
      recommendationReason: item.reason
    }));

    return {
      targetProductId: targetProduct.id,
      targetProductTitle: targetProduct.title,
      targetCategory: targetProduct.category,
      count: topRecs.length,
      recommendations: topRecs
    };
  }
}

module.exports = new RecommendationService();
module.exports.RecommendationService = RecommendationService;
