/**
 * Milestone 2 Automated Test Suite
 * Tests Marketplace Provider Adapters, Common Contract, Normalization, Registry, and Error Handling.
 */

const assert = require('assert');
const BaseAdapter = require('../backend/adapters/baseAdapter');
const AmazonAdapter = require('../backend/adapters/amazonAdapter');
const FlipkartAdapter = require('../backend/adapters/flipkartAdapter');
const MeeshoAdapter = require('../backend/adapters/meeshoAdapter');
const adapterRegistry = require('../backend/adapters/adapterRegistry');
const productModel = require('../backend/models/productModel');

async function runMilestone2Tests() {
  console.log('====================================================');
  console.log('🧪 Running Milestone 2: Marketplace Adapters Test Suite');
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

  const sampleProduct = productModel.getProductById('men-1');
  assert.ok(sampleProduct, 'Sample product men-1 must exist in seed database');

  // 1. BaseAdapter contract
  await test('BaseAdapter cannot be instantiated directly (abstract class)', async () => {
    assert.throws(() => new BaseAdapter('test', 'Test'), TypeError);
  });

  await test('BaseAdapter normalizeOffer produces standardized contract with defaults on null', async () => {
    class ConcreteAdapter extends BaseAdapter {
      constructor() {
        super('test', 'Test Marketplace', 'INR');
      }
    }
    const adapter = new ConcreteAdapter();
    const normalized = adapter.normalizeOffer(null);
    assert.strictEqual(normalized.provider, 'test');
    assert.strictEqual(normalized.providerName, 'Test Marketplace');
    assert.strictEqual(normalized.price, 0);
    assert.strictEqual(normalized.currency, 'INR');
    assert.strictEqual(normalized.rating, 0);
    assert.strictEqual(normalized.reviewCount, 0);
    assert.deepStrictEqual(normalized.feedback, []);
    assert.strictEqual(normalized.url, '#');
    assert.strictEqual(normalized.availability, 'out_of_stock');
  });

  await test('BaseAdapter normalizeOffer correctly parses string prices and ratings', async () => {
    class ConcreteAdapter extends BaseAdapter {
      constructor() {
        super('test', 'Test');
      }
    }
    const adapter = new ConcreteAdapter();
    const normalized = adapter.normalizeOffer({
      price: '₹ 1,299.00',
      rating: '4.5 out of 5',
      feedback: 'Single string feedback',
      url: 'https://example.com'
    });
    assert.strictEqual(normalized.price, 1299);
    assert.strictEqual(normalized.rating, 4.5);
    assert.strictEqual(normalized.reviewCount, 1);
    assert.deepStrictEqual(normalized.feedback, ['Single string feedback']);
    assert.strictEqual(normalized.availability, 'in_stock');
  });

  // 2. Amazon Adapter Tests
  await test('AmazonAdapter returns normalized offer for sample product', async () => {
    const amazon = new AmazonAdapter();
    const offer = await amazon.getOffers(sampleProduct);
    assert.strictEqual(offer.provider, 'amazon');
    assert.strictEqual(offer.providerName, 'Amazon');
    assert.strictEqual(offer.price, 399);
    assert.strictEqual(offer.rating, 4.2);
    assert.ok(Array.isArray(offer.feedback));
    assert.strictEqual(offer.feedback.length, 3);
    assert.strictEqual(offer.availability, 'in_stock');
  });

  await test('AmazonAdapter getProductDetails and getReviews return expected structures', async () => {
    const amazon = new AmazonAdapter();
    const details = await amazon.getProductDetails(sampleProduct);
    assert.strictEqual(details.provider, 'amazon');
    assert.strictEqual(details.title, sampleProduct.title);
    assert.strictEqual(details.price, 399);

    const reviews = await amazon.getReviews(sampleProduct);
    assert.strictEqual(reviews.provider, 'amazon');
    assert.strictEqual(reviews.rating, 4.2);
    assert.ok(Array.isArray(reviews.reviews));
    assert.strictEqual(reviews.reviews.length, 3);
  });

  // 3. Flipkart Adapter Tests
  await test('FlipkartAdapter returns normalized offer for sample product', async () => {
    const flipkart = new FlipkartAdapter();
    const offer = await flipkart.getOffers(sampleProduct);
    assert.strictEqual(offer.provider, 'flipkart');
    assert.strictEqual(offer.providerName, 'Flipkart');
    assert.strictEqual(offer.price, 901);
    assert.strictEqual(offer.rating, 4.1);
    assert.strictEqual(offer.availability, 'in_stock');
  });

  // 4. Meesho Adapter Tests
  await test('MeeshoAdapter returns normalized offer for sample product', async () => {
    const meesho = new MeeshoAdapter();
    const offer = await meesho.getOffers(sampleProduct);
    assert.strictEqual(offer.provider, 'meesho');
    assert.strictEqual(offer.providerName, 'Meesho');
    assert.strictEqual(offer.price, 500);
    assert.strictEqual(offer.rating, 3.6);
    assert.strictEqual(offer.availability, 'in_stock');
  });

  // 5. Registry Tests
  await test('AdapterRegistry contains amazon, flipkart, and meesho adapters', async () => {
    assert.ok(adapterRegistry.getAdapter('amazon') instanceof AmazonAdapter);
    assert.ok(adapterRegistry.getAdapter('flipkart') instanceof FlipkartAdapter);
    assert.ok(adapterRegistry.getAdapter('meesho') instanceof MeeshoAdapter);
    assert.strictEqual(adapterRegistry.getAllAdapters().length, 3);
  });

  await test('AdapterRegistry.getAllOffers queries all providers concurrently', async () => {
    const offers = await adapterRegistry.getAllOffers(sampleProduct);
    assert.strictEqual(offers.length, 3);
    const providers = offers.map((o) => o.provider);
    assert.deepStrictEqual(providers.sort(), ['amazon', 'flipkart', 'meesho']);
  });

  await test('AdapterRegistry.getBestOffer calculates lowest in-stock price offer', async () => {
    const offers = await adapterRegistry.getAllOffers(sampleProduct);
    const bestOffer = adapterRegistry.getBestOffer(offers);
    assert.ok(bestOffer);
    assert.strictEqual(bestOffer.provider, 'amazon');
    assert.strictEqual(bestOffer.price, 399); // Amazon has 399 vs Meesho 500 vs Flipkart 901
  });

  await test('AdapterRegistry handles null product gracefully without crashing', async () => {
    const offers = await adapterRegistry.getAllOffers(null);
    assert.deepStrictEqual(offers, []);
  });

  console.log('\n====================================================');
  console.log(`Milestone 2 Test Summary: ${passed} passed, ${failed} failed`);
  console.log('====================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

if (require.main === module) {
  runMilestone2Tests().catch((err) => {
    console.error('Fatal test error in Milestone 2:', err);
    process.exit(1);
  });
}

module.exports = runMilestone2Tests;
