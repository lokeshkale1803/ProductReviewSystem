/**
 * Milestone 5 Automated Test Suite
 * Tests Product Comparison Engine, Recommendation Engine, Compare UI Serving, and Slide Prototype Integration.
 */

const http = require('http');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const app = require('../server');

const TEST_PORT = 3005;
let serverInstance;

function request(urlPath) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: TEST_PORT,
        path: urlPath,
        method: 'GET'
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

async function runMilestone5Tests() {
  console.log('====================================================');
  console.log('🧪 Running Milestone 5: Comparison & Recommendations Test Suite');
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
    // 1. Comparison API tests
    await test('GET /api/compare?ids=men-1,men-2 returns side-by-side matrix & best deal', async () => {
      const res = await request('/api/compare?ids=men-1,men-2');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.data.count, 2);
      assert.strictEqual(res.json.data.products.length, 2);
      assert.ok(res.json.data.bestDeal);
      assert.strictEqual(res.json.data.bestDeal.productId, 'men-1'); // ₹399 vs ₹629
      assert.ok(res.json.data.bestDeal.savingsVsHighest > 0);
      assert.ok(res.json.data.matrix);
      assert.ok(Array.isArray(res.json.data.matrix.attributes));
      assert.ok(res.json.data.matrix.attributes.length >= 4);
    });

    await test('GET /api/compare?ids=shoes-1,shoes-2,shoes-3 handles 3 products simultaneously', async () => {
      const res = await request('/api/compare?ids=shoes-1,shoes-2,shoes-3');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.data.count, 3);
      assert.strictEqual(res.json.data.products.length, 3);
    });

    await test('GET /api/compare without ids returns 400 error', async () => {
      const res = await request('/api/compare');
      assert.strictEqual(res.statusCode, 400);
      assert.strictEqual(res.json.success, false);
      assert.ok(res.json.error.includes('required'));
    });

    await test('GET /api/compare?ids=nonexistent-1,nonexistent-2 returns 404', async () => {
      const res = await request('/api/compare?ids=nonexistent-1,nonexistent-2');
      assert.strictEqual(res.statusCode, 404);
      assert.strictEqual(res.json.success, false);
    });

    // 2. Recommendations API tests
    await test('GET /api/recommendations?productId=men-1 returns category-specific recommendations', async () => {
      const res = await request('/api/recommendations?productId=men-1');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.strictEqual(res.json.data.targetProductId, 'men-1');
      assert.ok(Array.isArray(res.json.data.recommendations));
      assert.ok(res.json.data.recommendations.length <= 4);
      assert.ok(res.json.data.recommendations.every((r) => r.id !== 'men-1'));
      assert.ok(res.json.data.recommendations.every((r) => r.recommendationReason));
    });

    await test('GET /api/recommendations without productId returns general trending recommendations', async () => {
      const res = await request('/api/recommendations');
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.json.success, true);
      assert.ok(Array.isArray(res.json.data.recommendations));
      assert.strictEqual(res.json.data.recommendations.length, 4);
    });

    // 3. Static serving of compare.html & js/compare.js
    await test('GET /compare.html returns 200 with HTML comparison page', async () => {
      const res = await request('/compare.html');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('Select Products to Compare'));
      assert.ok(res.body.includes('comparisonMatrix'));
      assert.ok(res.body.includes('js/compare.js'));
    });

    await test('GET /js/compare.js returns 200 with comparison controller logic', async () => {
      const res = await request('/js/compare.js');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('renderComparisonMatrix'));
      assert.ok(res.body.includes('triggerComparison'));
    });

    // 4. Verification of slide.html upgrade and link preservation
    await test('GET /slide.html returns 200 and links to compare.html', async () => {
      const res = await request('/slide.html');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('compare.html'));
      assert.ok(res.body.includes('select1'));
      assert.ok(res.body.includes('select2'));
    });

  } finally {
    await new Promise((resolve) => serverInstance.close(resolve));
  }

  console.log('\n====================================================');
  console.log(`Milestone 5 Test Summary: ${passed} passed, ${failed} failed`);
  console.log('====================================================');

  if (failed > 0) {
    throw new Error(`${failed} tests failed in Milestone 5 suite`);
  }
}

if (require.main === module) {
  runMilestone5Tests().catch((err) => {
    console.error('Fatal test error in Milestone 5:', err);
    process.exit(1);
  });
}

module.exports = runMilestone5Tests;
