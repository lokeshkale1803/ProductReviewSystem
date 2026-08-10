/**
 * Comparison Service
 * Compares two or more products side-by-side: specifications, multi-store prices,
 * rating differences, and best value calculation.
 */

const productService = require('./productService');

class ComparisonService {
  /**
   * Compare products by IDs
   * @param {string[]|string} ids - array or comma-separated IDs
   */
  async compareProducts(ids) {
    if (!ids) {
      throw new Error('Product IDs are required for comparison');
    }

    const idList = Array.isArray(ids)
      ? ids
      : String(ids).split(',').map((id) => id.trim()).filter(Boolean);

    if (idList.length === 0) {
      throw new Error('At least one valid product ID is required');
    }

    const products = await Promise.all(
      idList.map((id) => productService.getProductById(id))
    );

    const validProducts = products.filter(Boolean);
    if (validProducts.length === 0) {
      return null;
    }

    // Determine overall best deal among all compared products
    let overallBestDeal = null;
    let lowestPrice = Infinity;

    validProducts.forEach((p) => {
      const price = p.bestPrice || p.defaultPrice || 0;
      if (price > 0 && price < lowestPrice) {
        lowestPrice = price;
        overallBestDeal = {
          productId: p.id,
          title: p.title,
          price,
          provider: p.bestPriceProvider,
          savingsVsHighest: 0,
          percentageSavings: 0
        };
      }
    });

    // Calculate price deltas
    const prices = validProducts.map((p) => p.bestPrice || p.defaultPrice || 0).filter((pr) => pr > 0);
    const maxPrice = prices.length > 0 ? Math.max(...prices) : lowestPrice;
    if (overallBestDeal && maxPrice > lowestPrice) {
      overallBestDeal.savingsVsHighest = maxPrice - lowestPrice;
      overallBestDeal.percentageSavings = Math.round(((maxPrice - lowestPrice) / maxPrice) * 100);
    }

    // Generate comparison spec matrix
    const specKeys = new Set();
    validProducts.forEach((p) => {
      if (p.specifications && typeof p.specifications === 'object') {
        Object.keys(p.specifications).forEach((k) => specKeys.add(k));
      }
    });

    const matrix = {
      attributes: [
        {
          key: 'brand',
          label: 'Brand',
          values: validProducts.map((p) => ({ productId: p.id, value: p.brand || 'N/A' }))
        },
        {
          key: 'category',
          label: 'Category',
          values: validProducts.map((p) => ({ productId: p.id, value: p.category || 'N/A' }))
        },
        {
          key: 'bestPrice',
          label: 'Best Available Price',
          values: validProducts.map((p) => ({
            productId: p.id,
            value: `₹${p.bestPrice || p.defaultPrice}`,
            provider: p.bestPriceProvider,
            isBestOverall: p.id === (overallBestDeal ? overallBestDeal.productId : null)
          }))
        },
        {
          key: 'rating',
          label: 'Average Customer Rating',
          values: validProducts.map((p) => ({
            productId: p.id,
            value: `${p.averageRating || p.rating || 0} / 5`,
            reviewsCount: p.totalReviews || p.reviewCount || 0
          }))
        }
      ]
    };

    // Add dynamic specs to matrix
    specKeys.forEach((specKey) => {
      const formattedLabel = specKey
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase());

      matrix.attributes.push({
        key: specKey,
        label: formattedLabel,
        values: validProducts.map((p) => ({
          productId: p.id,
          value: (p.specifications && p.specifications[specKey]) || 'N/A'
        }))
      });
    });

    return {
      count: validProducts.length,
      products: validProducts,
      bestDeal: overallBestDeal,
      matrix
    };
  }
}

module.exports = new ComparisonService();
module.exports.ComparisonService = ComparisonService;
