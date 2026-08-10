/**
 * Milestone 3 Automated Test Suite
 * Tests Dynamic Product API, ProductService, Offers Aggregation, Filtering, Pagination, and Sorting.
 */

const http = require('http');
const assert = require('assert');
const app = require('../server');

const TEST_PORT = 3003;
let serverInstance;

function request(path, options = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: TEST_PORT,
        path,
        method: options.method || 'GET',
        headers: options.headers || {}
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(body);
          } catch (_) {}
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body,
            json
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function runMilestone3Tests() {
  console.log('====================================================');
  console.log('🧪 Running Milestone 3: Dynamic Product API Test Suite');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    try {
      await fn();
      console.log(`  ✅ PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`  ❌ FAIL: ${name}`);
      console.error(`     Error: ${err.message}\n`);
      failed++;
    }
  }

  // Start test server instance
  await new Promise((resolve) => {
    serverInstance = app.listen(TEST_PORT, resolve);
  });

  try {
    // 1. All products with enrichment
    await test('GET /api/products returns all products enriched with bestPrice and offers', async () => {
      const res = await request('/api/products');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.count, 34);
      const sample = res.json.data[0];
      assert.ok(sample.bestPrice !== undefined);
      assert.ok(sample.offersCount >= 1);
      assert.ok(Array.isArray(sample.offers));
    });

    // 2. Category filtering
    await test('GET /api/products?category=women returns 8 women wear products', async () => {
      const res = await request('/api/products?category=women');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 8);
      assert.ok(res.json.data.every((p) => p.category === 'women'));
    });

    // 3. Search query
    await test('GET /api/products?search=puma returns Puma sneakers', async () => {
      const res = await request('/api/products?search=puma');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.json.count >= 1);
      assert.ok(res.json.data.some((p) => p.brand.toLowerCase() === 'puma'));
    });

    // 4. Pagination
    await test('GET /api/products?page=1&limit=5 returns 5 items with pagination metadata', async () => {
      const res = await request('/api/products?page=1&limit=5');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 5);
      assert.ok(res.json.pagination);
      assert.strictEqual(res.json.pagination.total, 34);
      assert.strictEqual(res.json.pagination.page, 1);
      assert.strictEqual(res.json.pagination.limit, 5);
      assert.strictEqual(res.json.pagination.totalPages, 7);
      assert.strictEqual(res.json.pagination.hasNextPage, true);
      assert.strictEqual(res.json.pagination.hasPrevPage, false);
    });

    await test('GET /api/products?page=2&limit=5 returns the next 5 items', async () => {
      const res1 = await request('/api/products?page=1&limit=5');
      const res2 = await request('/api/products?page=2&limit=5');
      assert.strictEqual(res2.statusCode, 200);
      assert.strictEqual(res2.json.count, 5);
      assert.strictEqual(res2.json.pagination.page, 2);
      assert.notStrictEqual(res1.json.data[0].id, res2.json.data[0].id);
    });

    // 5. Sorting
    await test('GET /api/products?sort=price_asc sorts items in ascending order', async () => {
      const res = await request('/api/products?sort=price_asc');
      assert.strictEqual(res.statusCode, 200);
      const prices = res.json.data.map((p) => p.bestPrice);
      for (let i = 0; i < prices.length - 1; i++) {
        assert.ok(prices[i] <= prices[i + 1], `Price at ${i} (${prices[i]}) should be <= ${prices[i+1]}`);
      }
    });

    // 6. Single product lookup
    await test('GET /api/products/men-1 returns complete product with offers', async () => {
      const res = await request('/api/products/men-1');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.data.id, 'men-1');
      assert.strictEqual(res.json.data.bestPrice, 399);
      assert.strictEqual(res.json.data.bestPriceProvider, 'Amazon');
    });

    // 7. Product marketplace offers comparison endpoint
    await test('GET /api/products/men-1/offers returns multi-marketplace comparison table data', async () => {
      const res = await request('/api/products/men-1/offers');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.data.productId, 'men-1');
      assert.ok(Array.isArray(res.json.data.offers));
      assert.strictEqual(res.json.data.offers.length, 3);
      const providers = res.json.data.offers.map((o) => o.provider);
      assert.deepStrictEqual(providers.sort(), ['amazon', 'flipkart', 'meesho']);
      assert.ok(res.json.data.reviewsSummary);
      assert.ok(Array.isArray(res.json.data.reviewsSummary.allReviews));
    });

    // 8. 404 for invalid product offers
    await test('GET /api/products/invalid-id/offers returns 404 with error', async () => {
      const res = await request('/api/products/invalid-id/offers');
      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.json.success, false);
      assert.ok(res.json.error.includes('not found'));
    });

  } finally {
    await new Promise((resolve) => serverInstance.close(resolve));
  }

  console.log('\n====================================================');
  console.log(`Milestone 3 Test Summary: ${passed} passed, ${failed} failed`);
  console.log('====================================================');

  if (failed > 0) {
    throw new Error(`${failed} tests failed in Milestone 3 suite`);
  }
}

if (require.main === module) {
  runMilestone3Tests().catch((err) => {
    console.error('Fatal test error in Milestone 3:', err);
    process.exit(1);
  });
}

module.exports = runMilestone3Tests;
