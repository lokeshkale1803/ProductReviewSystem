/**
 * Product Comparison & Recommendations Controller
 * Powers compare.html with live side-by-side matrix comparison and dynamic recommendations.
 */

(function () {
  let allCatalogProducts = [];

  /**
   * Helper to format star icons
   */
  function renderStars(rating) {
    const numRating = Math.round(Number(rating) || 4);
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      starsHtml += i <= numRating ? '<i class="fas fa-star" style="color:#f3b519;"></i>' : '<i class="far fa-star" style="color:#ccc;"></i>';
    }
    return starsHtml;
  }

  /**
   * Populate product dropdowns
   */
  function populateDropdowns(selectElements, products) {
    selectElements.forEach((select) => {
      const currentVal = select.value;
      select.innerHTML = '<option value="">-- Choose a Product --</option>';

      const categories = ['men', 'women', 'shoes', 'jeans'];
      const catLabels = { men: "Men's Wear", women: "Women's Wear", shoes: 'Shoes', jeans: 'Jeans' };

      categories.forEach((cat) => {
        const catProducts = products.filter((p) => p.category === cat);
        if (catProducts.length > 0) {
          const optGroup = document.createElement('optgroup');
          optGroup.label = catLabels[cat] || cat;
          catProducts.forEach((p) => {
            const opt = document.createElement('option');
            opt.value = p.id;
            opt.textContent = `${p.brand} - ${p.title} (₹${p.bestPrice || p.defaultPrice})`;
            optGroup.appendChild(opt);
          });
          select.appendChild(optGroup);
        }
      });

      if (currentVal) select.value = currentVal;
    });
  }

  /**
   * Render side-by-side comparison matrix
   */
  function renderComparisonMatrix(comparisonData) {
    const matrixContainer = document.getElementById('comparisonMatrix');
    if (!matrixContainer || !comparisonData) return;

    const { products, bestDeal, matrix } = comparisonData;

    if (!products || products.length === 0) {
      matrixContainer.innerHTML = '<div class="alert alert-info text-center p-4">Please select products above to compare.</div>';
      return;
    }

    let html = '';

    // Best deal highlight banner if multiple products compared
    if (bestDeal && products.length > 1 && bestDeal.savingsVsHighest > 0) {
      html += `
        <div style="background:#e8f8f5;border-left:5px solid #088178;padding:15px 20px;border-radius:6px;margin-bottom:25px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;">
          <div>
            <h5 style="color:#088178;margin:0 0 4px 0;font-weight:700;">🏆 Best Deal: ${bestDeal.title}</h5>
            <p style="margin:0;color:#2c3e50;font-size:14px;">Available for <strong>₹${bestDeal.price}</strong> on <strong>${bestDeal.provider || 'Store'}</strong> (Save ₹${bestDeal.savingsVsHighest} / ${bestDeal.percentageSavings}% vs highest price)!</p>
          </div>
          <span style="background:#088178;color:#fff;font-size:12px;font-weight:600;padding:6px 14px;border-radius:20px;">Top Savings Deal</span>
        </div>
      `;
    }

    // Comparison Table
    html += '<div style="overflow-x:auto;"><table class="table" style="width:100%;border-collapse:collapse;margin-bottom:30px;background:#fff;border-radius:8px;box-shadow:0 2px 10px rgba(0,0,0,0.05);">';
    
    // Product Headers (Images & Titles)
    html += '<tr style="background:#f8f9fa;border-bottom:2px solid #e9ecef;"><th style="padding:15px;width:200px;font-size:14px;">Product Overview</th>';
    products.forEach((p) => {
      const isBest = bestDeal && bestDeal.productId === p.id && products.length > 1;
      html += `
        <td style="padding:15px;text-align:center;min-width:260px;vertical-align:top;position:relative;">
          ${isBest ? '<div style="position:absolute;top:10px;right:10px;background:#088178;color:#fff;font-size:11px;padding:3px 8px;border-radius:12px;font-weight:700;">BEST DEAL</div>' : ''}
          <img src="${p.mainImage}" alt="${p.title}" style="width:140px;height:140px;object-fit:contain;margin:0 auto 10px auto;display:block;border-radius:6px;">
          <h5 style="font-size:15px;font-weight:700;color:#222;margin-bottom:5px;">${p.title}</h5>
          <span style="display:inline-block;font-size:12px;color:#088178;font-weight:600;text-transform:uppercase;margin-bottom:8px;">${p.brand}</span>
          <div style="margin-bottom:10px;">${renderStars(p.averageRating || p.rating)} <span style="font-size:13px;color:#777;">(${p.averageRating || p.rating})</span></div>
          <div style="font-size:18px;font-weight:800;color:#088178;margin-bottom:10px;">₹${p.bestPrice || p.defaultPrice}</div>
          <a href="${p.staticHtmlPage || 'sproduct.html'}" class="normal" style="padding:8px 16px;background:#088178;color:#fff;border-radius:4px;text-decoration:none;font-size:12px;display:inline-block;font-weight:600;">View Product</a>
        </td>
      `;
    });
    html += '</tr>';

    // Multi-Store Price Comparison Breakdown
    html += '<tr style="background:#f1f7f6;border-bottom:1px solid #e2ece9;"><th style="padding:12px 15px;font-size:14px;color:#088178;">Marketplace Breakdown</th>';
    products.forEach((p) => {
      let storeOffers = '';
      if (p.offers && p.offers.length > 0) {
        storeOffers = p.offers.map((o) => `
          <div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:13px;border-bottom:1px dashed #eee;">
            <span><strong>${o.providerName}</strong></span>
            <span style="font-weight:700;color:#222;">₹${o.price}</span>
          </div>
        `).join('');
      } else {
        storeOffers = `<span style="font-size:13px;">₹${p.defaultPrice}</span>`;
      }
      html += `<td style="padding:12px 15px;">${storeOffers}</td>`;
    });
    html += '</tr>';

    // Specifications Matrix Rows
    if (matrix && matrix.attributes) {
      matrix.attributes.forEach((attr, idx) => {
        // Skip duplicate brand/category rows
        if (attr.key === 'brand' || attr.key === 'category') return;

        const rowBg = idx % 2 === 0 ? '#fff' : '#fafafa';
        html += `<tr style="background:${rowBg};border-bottom:1px solid #eee;"><th style="padding:12px 15px;font-size:13px;color:#444;">${attr.label}</th>`;
        attr.values.forEach((valObj) => {
          html += `<td style="padding:12px 15px;font-size:13px;color:#555;">${valObj.value}</td>`;
        });
        html += '</tr>';
      });
    }

    html += '</table></div>';
    matrixContainer.innerHTML = html;
  }

  /**
   * Render dynamic recommendations
   */
  async function loadRecommendations(primaryProductId) {
    const recContainer = document.getElementById('recommendationContainer');
    if (!recContainer) return;

    try {
      const res = await window.PrsApi.getRecommendations(primaryProductId, 4);
      if (res && res.success && Array.isArray(res.data.recommendations) && res.data.recommendations.length > 0) {
        let recHtml = '';
        res.data.recommendations.forEach((p) => {
          recHtml += `
            <div class="pro" onclick="window.location.href='${p.staticHtmlPage || 'sproduct.html'}';" style="position:relative;">
              <span style="position:absolute;top:10px;left:10px;background:#088178;color:#fff;font-size:10px;padding:3px 8px;border-radius:10px;font-weight:600;">${p.recommendationReason || 'Recommended'}</span>
              <img src="${p.mainImage}" alt="${p.title}">
              <div class="des">
                <span>${p.brand}</span>
                <h5>${p.title}</h5>
                <div class="star">${renderStars(p.averageRating || p.rating)}</div>
                <h4>₹${p.bestPrice || p.defaultPrice}</h4>
              </div>
              <a href="${p.staticHtmlPage || 'sproduct.html'}"><i class="fa-solid fa-cart-shopping"></i></a>
            </div>
          `;
        });
        recContainer.innerHTML = recHtml;
      }
    } catch (err) {
      console.warn('[PRS Recommendations] Could not load recommendations:', err.message);
    }
  }

  /**
   * Execute comparison for current select values
   */
  async function triggerComparison() {
    const select1 = document.getElementById('selectProduct1');
    const select2 = document.getElementById('selectProduct2');
    const matrixContainer = document.getElementById('comparisonMatrix');

    const id1 = select1 ? select1.value : '';
    const id2 = select2 ? select2.value : '';

    const selectedIds = [id1, id2].filter(Boolean);

    if (selectedIds.length === 0) {
      if (matrixContainer) {
        matrixContainer.innerHTML = '<div class="alert alert-info text-center p-4" style="background:#eaf2f8;color:#2980b9;padding:20px;border-radius:6px;text-align:center;">Please select at least one product from the dropdowns above to view details and comparison.</div>';
      }
      return;
    }

    if (matrixContainer) {
      matrixContainer.innerHTML = '<div style="text-align:center;padding:40px;color:#088178;"><i class="fas fa-spinner fa-spin fa-2x"></i><p style="margin-top:10px;">Loading live marketplace comparison...</p></div>';
    }

    try {
      const response = await window.PrsApi.compareProducts(selectedIds);
      if (response && response.success && response.data) {
        renderComparisonMatrix(response.data);
        loadRecommendations(selectedIds[0]);
      } else {
        if (matrixContainer) {
          matrixContainer.innerHTML = '<div class="alert alert-warning text-center" style="background:#fef9e7;color:#7d6608;padding:20px;border-radius:6px;text-align:center;">No comparison data available for the selected items.</div>';
        }
      }
    } catch (err) {
      if (matrixContainer) {
        matrixContainer.innerHTML = `<div style="background:#fdebd0;color:#78281f;padding:20px;border-radius:6px;text-align:center;">Failed to load comparison: ${err.message}. Please check if PRS server is running.</div>`;
      }
    }
  }

  /**
   * Initialize Comparison Page
   */
  async function initComparePage() {
    const select1 = document.getElementById('selectProduct1');
    const select2 = document.getElementById('selectProduct2');

    if (!select1 || !select2) return;

    if (!window.PrsApi) {
      console.warn('[PRS Compare] PrsApi is missing');
      return;
    }

    try {
      const isApiAvailable = await window.PrsApi.checkApiAvailable();
      if (!isApiAvailable) {
        const matrixContainer = document.getElementById('comparisonMatrix');
        if (matrixContainer) {
          matrixContainer.innerHTML = '<div style="background:#f2f3f4;padding:25px;border-radius:6px;text-align:center;color:#555;">Live comparison requires the PRS backend server. Run <code>npm start</code> and reload.</div>';
        }
        return;
      }

      // Fetch all products to populate dropdowns
      const prodsRes = await window.PrsApi.getProducts();
      if (prodsRes && prodsRes.success && Array.isArray(prodsRes.data)) {
        allCatalogProducts = prodsRes.data;
        populateDropdowns([select1, select2], allCatalogProducts);

        // Check URL params or set smart defaults
        const urlParams = new URLSearchParams(window.location.search);
        const paramIds = urlParams.get('ids');

        if (paramIds) {
          const ids = paramIds.split(',');
          if (ids[0]) select1.value = ids[0].trim();
          if (ids[1]) select2.value = ids[1].trim();
        } else {
          // Default selection: Men Shirt vs Men Denim Jacket
          select1.value = 'men-1';
          select2.value = 'men-2';
        }

        // Attach change listeners
        select1.addEventListener('change', triggerComparison);
        select2.addEventListener('change', triggerComparison);

        // Run initial comparison
        triggerComparison();
      }
    } catch (err) {
      console.error('[PRS Compare] Initialization error:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initComparePage);
  } else {
    initComparePage();
  }
})();
