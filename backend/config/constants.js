/**
 * Application Configuration & Constants
 * Product Review System (PRS)
 */

const PORT = process.env.PORT || 3000;
const API_PREFIX = '/api';

const CATEGORIES = Object.freeze(['men', 'women', 'shoes', 'jeans']);

const CATEGORY_NAMES = Object.freeze({
  men: "Men's Fashion",
  women: "Women's Wear",
  shoes: "Footwear",
  jeans: "Denim Collection"
});

const MARKETPLACES = Object.freeze(['amazon', 'flipkart', 'meesho']);

const MARKETPLACE_INFO = Object.freeze({
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    badgeColor: '#ff9900',
    defaultCurrency: 'INR',
    currencySymbol: '₹'
  },
  flipkart: {
    id: 'flipkart',
    name: 'Flipkart',
    badgeColor: '#2874f0',
    defaultCurrency: 'INR',
    currencySymbol: '₹'
  },
  meesho: {
    id: 'meesho',
    name: 'Meesho',
    badgeColor: '#e01a59',
    defaultCurrency: 'INR',
    currencySymbol: '₹'
  }
});

module.exports = {
  PORT,
  API_PREFIX,
  CATEGORIES,
  CATEGORY_NAMES,
  MARKETPLACES,
  MARKETPLACE_INFO
};
