/**
 * Milestone 1 Automated Test Suite
 * Tests PRS Backend Foundation, Static Serving, Health Check, DAL, and REST API Endpoints.
 */

const http = require('http');
const assert = require('assert');
const app = require('../server');

const TEST_PORT = 3001;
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
    if (options.body) {
      req.write(typeof options.body === 'string' ? options.body : JSON.stringify(options.body));
    }
    req.end();
  });
}

async function runTests() {
  console.log('====================================================');
  console.log('🧪 Running Milestone 1 Verification Test Suite');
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

  // Start test server
  await new Promise((resolve) => {
    serverInstance = app.listen(TEST_PORT, resolve);
  });

  try {
    // 1. Health check
    await test('GET /api/health returns 200 and status ok', async () => {
      const res = await request('/api/health');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.status, 'ok');
      assert.strictEqual(typeof res.json.uptimeSeconds, 'number');
      assert.ok(res.json.timestamp);
    });

    // 2. Static asset serving
    await test('GET /index.html returns 200 with HTML content', async () => {
      const res = await request('/index.html');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('<!DOCTYPE html>'));
      assert.ok(res.body.includes('Product Review System'));
    });

    await test('GET /style.css returns 200 with CSS content', async () => {
      const res = await request('/style.css');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('.section-p1'));
    });

    // 3. Categories Endpoint
    await test('GET /api/categories returns all 4 categories', async () => {
      const res = await request('/api/categories');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.count, 4);
      const catIds = res.json.data.map((c) => c.id);
      assert.deepStrictEqual(catIds.sort(), ['jeans', 'men', 'shoes', 'women']);
    });

    // 4. Products Endpoint - All Products
    await test('GET /api/products returns all 34 catalog products', async () => {
      const res = await request('/api/products');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.count, 34);
      assert.strictEqual(res.json.data.length, 34);
    });

    // 5. Category Filtering
    await test('GET /api/products?category=men returns exactly 10 products', async () => {
      const res = await request('/api/products?category=men');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 10);
      assert.ok(res.json.data.every((p) => p.category === 'men'));
    });

    await test('GET /api/products?category=women returns exactly 8 products', async () => {
      const res = await request('/api/products?category=women');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 8);
      assert.ok(res.json.data.every((p) => p.category === 'women'));
    });

    await test('GET /api/products?category=shoes returns exactly 8 products', async () => {
      const res = await request('/api/products?category=shoes');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 8);
      assert.ok(res.json.data.every((p) => p.category === 'shoes'));
    });

    await test('GET /api/products?category=jeans returns exactly 8 products', async () => {
      const res = await request('/api/products?category=jeans');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.count, 8);
      assert.ok(res.json.data.every((p) => p.category === 'jeans'));
    });

    // 6. Search Filtering
    await test('GET /api/products?search=hoodie returns matching products', async () => {
      const res = await request('/api/products?search=hoodie');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.json.count >= 2);
      assert.ok(
        res.json.data.every(
          (p) =>
            p.title.toLowerCase().includes('hoodie') ||
            p.description.toLowerCase().includes('hoodie')
        )
      );
    });

    // 7. Single Product Lookup by ID
    await test('GET /api/products/men-1 returns complete product detail with marketplace offers', async () => {
      const res = await request('/api/products/men-1');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.data.id, 'men-1');
      assert.strictEqual(res.json.data.title, 'Favnic Man Slim Fit Cotton Shirt');
      assert.strictEqual(res.json.data.category, 'men');
      assert.strictEqual(res.json.data.staticHtmlPage, 'sproduct.html');
      assert.ok(Array.isArray(res.json.data.initialMarketplaceOffers));
      assert.strictEqual(res.json.data.initialMarketplaceOffers.length, 3);
    });

    // 8. 404 Handling for Missing Product
    await test('GET /api/products/unknown-id returns 404 with JSON error', async () => {
      const res = await request('/api/products/unknown-id');
      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.json.success, false);
      assert.ok(res.json.error.includes('not found'));
    });

    // 9. 404 Handling for Unmatched API Route
    await test('GET /api/nonexistent-route returns 404 JSON', async () => {
      const res = await request('/api/nonexistent-route');
      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.json.success, false);
      assert.ok(res.json.error.includes('API route not found'));
    });

    // 10. Data Integrity Schema Test across all 34 products
    await test('Data Schema Integrity: all 34 products have required fields', async () => {
      const res = await request('/api/products');
      const requiredFields = [
        'id',
        'title',
        'brand',
        'category',
        'defaultPrice',
        'mainImage',
        'staticHtmlPage',
        'specifications',
        'initialMarketplaceOffers'
      ];
      for (const item of res.json.data) {
        for (const field of requiredFields) {
          assert.ok(
            item[field] !== undefined && item[field] !== null,
            `Product ${item.id} missing mandatory field: ${field}`
          );
        }
      }
    });

  } finally {
    await new Promise((resolve) => serverInstance.close(resolve));
  }

  console.log('\n====================================================');
  console.log(`Test Summary: ${passed} passed, ${failed} failed`);
  console.log('====================================================');

  if (failed > 0) {
    throw new Error(`${failed} tests failed in Milestone 1 suite`);
  }
}

if (require.main === module) {
  runTests().catch((err) => {
    console.error('Fatal test error in Milestone 1:', err);
    process.exit(1);
  });
}

module.exports = runTests;
