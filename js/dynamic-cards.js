/**
 * Dynamic Product Cards Renderer
 * Progressively enhances catalog and featured product grids with live backend data.
 * Preserves existing static cards and CSS classes (.pro, .des, .star, h5, h4).
 */

(function () {
  /**
   * Helper to generate FontAwesome star review icons
   * @param {number} rating
   * @returns {string}
   */
  function renderStarIcons(rating) {
    const numRating = Math.round(Number(rating) || 4);
    let starsHtml = '';
    for (let i = 1; i <= 5; i++) {
      if (i <= numRating) {
        starsHtml += '<i class="fas fa-star"></i>';
      } else {
        starsHtml += '<i class="far fa-star"></i>';
      }
    }
    return starsHtml;
  }

  /**
   * Determine the category context for the current page
   * @returns {Object} query params for PrsApi.getProducts
   */
  function detectPageCategory() {
    const path = window.location.pathname.toLowerCase();

    if (path.includes('men.html')) {
      return { category: 'men' };
    }
    if (path.includes('women.html')) {
      return { category: 'women' };
    }
    if (path.includes('shoes.html')) {
      return { category: 'shoes' };
    }
    if (path.includes('jeans.html')) {
      return { category: 'jeans' };
    }
    if (path.includes('index.html') || path.endsWith('/') || path === '') {
      return { featured: 'true' };
    }
    return {};
  }

  /**
   * Create DOM element for a product card adhering strictly to style.css classes
   * @param {Object} product
   * @returns {HTMLElement}
   */
  function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'pro';
    const targetUrl = product.staticHtmlPage || `sproduct.html?id=${encodeURIComponent(product.id)}`;

    card.setAttribute('onclick', `window.location.href='${targetUrl}';`);
    card.setAttribute('data-product-id', product.id);

    const price = product.bestPrice || product.defaultPrice || 0;
    const rating = product.averageRating || product.rating || 4;

    card.innerHTML = `
      <img src="${product.mainImage}" alt="${product.title}">
      <div class="des">
        <span>${product.brand || 'PRS'}</span>
        <h5>${product.title}</h5>
        <div class="star">
          ${renderStarIcons(rating)}
        </div>
        <h4>₹${price}</h4>
      </div>
      <a href="${targetUrl}"><i class="fa-solid fa-cart-shopping"></i></a>
    `;

    return card;
  }

  /**
   * Initialize dynamic card hydration
   */
  async function initDynamicCards() {
    const proContainer = document.querySelector('#product1 .pro-container');
    if (!proContainer) return;

    if (!window.PrsApi) {
      console.warn('[PRS] PrsApi client not loaded; maintaining static fallback.');
      return;
    }

    try {
      const isApiAvailable = await window.PrsApi.checkApiAvailable();
      if (!isApiAvailable) {
        // Silent fallback: keep static cards intact
        return;
      }

      const queryParams = detectPageCategory();
      const response = await window.PrsApi.getProducts(queryParams);

      if (response && response.success && Array.isArray(response.data) && response.data.length > 0) {
        // Smoothly replace cards with live dynamic cards
        proContainer.innerHTML = '';
        response.data.forEach((product) => {
          const card = createProductCard(product);
          proContainer.appendChild(card);
        });

        // Trigger IntersectionObserver scroll animation if movement.js is present
        const section = document.querySelector('#product1.section-p1');
        if (section) {
          section.classList.add('show');
        }
      }
    } catch (err) {
      // On any unexpected error, fail silently so static content remains viewable
      console.warn('[PRS Dynamic Cards] Fallback active:', err.message);
    }
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDynamicCards);
  } else {
    initDynamicCards();
  }
})();
