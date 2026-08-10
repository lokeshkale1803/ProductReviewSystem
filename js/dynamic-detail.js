/**
 * Dynamic Product Detail & Multi-Marketplace Comparison Table Renderer
 * Progressively enhances product detail views with real-time aggregated offers and reviews.
 * Safely falls back to static table content if API is unavailable.
 */

(function () {
  /**
   * Determine product ID from URL query param or HTML filename
   * @returns {string|null}
   */
  function detectProductId() {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('id')) {
      return urlParams.get('id');
    }

    const path = window.location.pathname.toLowerCase();
    const filename = path.substring(path.lastIndexOf('/') + 1).replace('.html', '');

    // Mapping static filenames to product IDs
    if (filename === 'sproduct') return 'men-1';
    if (filename.startsWith('sproduct')) {
      const num = filename.replace('sproduct', '');
      return `men-${num}`;
    }
    if (filename.startsWith('women')) {
      const num = filename.replace('women', '');
      return `women-${num}`;
    }
    if (filename.startsWith('shoes')) {
      const num = filename.replace('shoes', '');
      return `shoes-${num}`;
    }
    if (filename.startsWith('jeans')) {
      const num = filename.replace('jeans', '');
      return `jeans-${num}`;
    }

    return null;
  }

  /**
   * Update the multi-store review comparison table on detail pages
   * @param {Object} offersData
   */
  function updateComparisonTable(offersData) {
    const table = document.querySelector('#prodetails table.table');
    if (!table || !offersData || !Array.isArray(offersData.offers)) return;

    const offers = offersData.offers;
    if (offers.length === 0) return;

    // Generate table rows dynamically preserving styling
    let headerRow = '<tr><th>Website Name</th>';
    let titleRow = `<tr><th>${offersData.productTitle || 'Product Name'}</th>`;
    let imageRow = '<tr><th>Product Image</th>';
    let priceRow = '<tr><th>Product Price</th>';
    let feedbackRow = '<tr><th>Product Feedback</th>';
    let ratingRow = '<tr><th>Product Review</th>';
    let linkRow = '<tr><th>Reference Link</th>';

    offers.forEach((offer) => {
      headerRow += `<td><strong>${offer.providerName}</strong></td>`;
      titleRow += `<td>${offersData.productTitle}</td>`;
      imageRow += `<td><img src="${offersData.mainImage}" alt="${offersData.productTitle}" style="width:100%;height:180px;object-fit:contain;"></td>`;
      priceRow += `<td><span style="font-size:1.1em;font-weight:bold;color:#088178;">₹${offer.price}</span></td>`;
      
      const feedbackItems = offer.feedback && offer.feedback.length > 0
        ? offer.feedback.map((f, i) => `${i + 1}. ${f}`).join('<br>')
        : 'No feedback available';
      feedbackRow += `<td>${feedbackItems}</td>`;

      ratingRow += `<td>⭐ ${offer.rating} / 5 (${offer.reviewCount} reviews)</td>`;
      linkRow += `<td><a href="${offer.url}" target="_blank" rel="noopener noreferrer" class="normal" style="padding:6px 14px;background:#088178;color:#fff;border-radius:4px;text-decoration:none;font-size:12px;display:inline-block;">Visit Store</a></td>`;
    });

    headerRow += '</tr>';
    titleRow += '</tr>';
    imageRow += '</tr>';
    priceRow += '</tr>';
    feedbackRow += '</tr>';
    ratingRow += '</tr>';
    linkRow += '</tr>';

    table.innerHTML = headerRow + titleRow + imageRow + priceRow + feedbackRow + ratingRow + linkRow;
  }

  /**
   * Initialize dynamic detail table hydration
   */
  async function initDynamicDetail() {
    const prodetails = document.getElementById('prodetails');
    if (!prodetails) return;

    if (!window.PrsApi) return;

    try {
      const isApiAvailable = await window.PrsApi.checkApiAvailable();
      if (!isApiAvailable) return; // Silent fallback

      const productId = detectProductId();
      if (!productId) return;

      const response = await window.PrsApi.getProductOffers(productId);
      if (response && response.success && response.data) {
        updateComparisonTable(response.data);
      }
    } catch (err) {
      console.warn('[PRS Dynamic Detail] Fallback active:', err.message);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDynamicDetail);
  } else {
    initDynamicDetail();
  }
})();
