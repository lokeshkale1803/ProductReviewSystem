/**
 * Milestone 4 Automated Test Suite
 * Tests Dynamic Frontend Rendering, Progressive Enhancement, Static Serving of JS Modules, and HTML File Integrity.
 */

const http = require('http');
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const app = require('../server');

const TEST_PORT = 3004;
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
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body
          });
        });
      }
    );
    req.on('error', reject);
    req.end();
  });
}

async function runMilestone4Tests() {
  console.log('====================================================');
  console.log('🧪 Running Milestone 4: Dynamic Frontend Rendering Test Suite');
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
    // 1. Check frontend JS files exist on disk
    await test('Frontend client scripts exist on disk', async () => {
      const files = ['js/prs-api.js', 'js/dynamic-cards.js', 'js/dynamic-detail.js'];
      for (const file of files) {
        const fullPath = path.join(__dirname, '..', file);
        assert.ok(fs.existsSync(fullPath), `File ${file} must exist`);
      }
    });

    // 2. Static HTTP serving of frontend JS files
    await test('GET /js/prs-api.js returns 200 with JavaScript content', async () => {
      const res = await request('/js/prs-api.js');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('PrsApi'));
      assert.ok(res.body.includes('checkApiAvailable'));
    });

    await test('GET /js/dynamic-cards.js returns 200 with card rendering logic', async () => {
      const res = await request('/js/dynamic-cards.js');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('createProductCard'));
      assert.ok(res.body.includes('pro-container'));
    });

    await test('GET /js/dynamic-detail.js returns 200 with detail rendering logic', async () => {
      const res = await request('/js/dynamic-detail.js');
      assert.strictEqual(res.statusCode, 200);
      assert.ok(res.body.includes('updateComparisonTable'));
      assert.ok(res.body.includes('prodetails'));
    });

    // 3. Verify HTML pages include script tags while preserving static fallback markup
    const pages = [
      { file: 'index.html', script: 'js/dynamic-cards.js', hasFallback: 'id="product1"' },
      { file: 'Men.html', script: 'js/dynamic-cards.js', hasFallback: 'class="pro-container"' },
      { file: 'Women.html', script: 'js/dynamic-cards.js', hasFallback: 'class="pro-container"' },
      { file: 'shoes.html', script: 'js/dynamic-cards.js', hasFallback: 'class="pro-container"' },
      { file: 'Jeans.html', script: 'js/dynamic-cards.js', hasFallback: 'class="pro-container"' },
      { file: 'sproduct.html', script: 'js/dynamic-detail.js', hasFallback: 'id="prodetails"' }
    ];

    for (const p of pages) {
      await test(`HTML Integrity & Scripts: ${p.file} includes ${p.script} and preserves fallback`, async () => {
        const content = fs.readFileSync(path.join(__dirname, '..', p.file), 'utf8');
        assert.ok(content.includes('js/prs-api.js'), `${p.file} must include js/prs-api.js`);
        assert.ok(content.includes(p.script), `${p.file} must include ${p.script}`);
        assert.ok(content.includes(p.hasFallback), `${p.file} must contain fallback element ${p.hasFallback}`);
      });
    }

    // 4. Verify all 34 product HTML detail pages exist and remain intact
    await test('All 34 static product detail pages exist and are preserved', async () => {
      const expectedPages = [
        'sproduct.html', 'sproduct2.html', 'sproduct3.html', 'sproduct4.html', 'sproduct5.html',
        'sproduct6.html', 'sproduct7.html', 'sproduct8.html', 'sproduct9.html', 'sproduct10.html',
        'women1.html', 'women2.html', 'women3.html', 'women4.html', 'women5.html', 'women6.html', 'women7.html', 'women8.html',
        'shoes1.html', 'shoes2.html', 'shoes3.html', 'shoes4.html', 'shoes5.html', 'shoes6.html', 'shoes7.html', 'shoes8.html',
        'jeans1.html', 'jeans2.html', 'jeans3.html', 'jeans4.html', 'jeans5.html', 'jeans6.html', 'jeans7.html', 'jeans8.html'
      ];
      for (const pageName of expectedPages) {
        const pPath = path.join(__dirname, '..', pageName);
        assert.ok(fs.existsSync(pPath), `Page ${pageName} must exist`);
      }
    });

  } finally {
    await new Promise((resolve) => serverInstance.close(resolve));
  }

  console.log('\n====================================================');
  console.log(`Milestone 4 Test Summary: ${passed} passed, ${failed} failed`);
  console.log('====================================================');

  if (failed > 0) {
    throw new Error(`${failed} tests failed in Milestone 4 suite`);
  }
}

if (require.main === module) {
  runMilestone4Tests().catch((err) => {
    console.error('Fatal test error in Milestone 4:', err);
    process.exit(1);
  });
}

module.exports = runMilestone4Tests;
