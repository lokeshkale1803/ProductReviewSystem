/**
 * Master Test Runner for ProductReviewSystem (PRS)
 * Executes all milestone test suites sequentially.
 */

const path = require('path');
const fs = require('fs');

async function runAllTests() {
  console.log('====================================================');
  console.log('🌟 PRS FULL TEST SUITE RUNNER');
  console.log('====================================================\n');

  const testFiles = [
    'milestone1.test.js',
    'milestone2.test.js',
    'milestone3.test.js',
    'milestone4.test.js',
    'milestone5.test.js'
  ];

  let totalSuites = 0;
  let passedSuites = 0;

  for (const file of testFiles) {
    const filePath = path.join(__dirname, file);
    if (fs.existsSync(filePath)) {
      totalSuites++;
      console.log(`\n▶️  Executing: ${file}`);
      try {
        const testModule = require(filePath);
        if (typeof testModule === 'function') {
          await testModule();
        }
        passedSuites++;
      } catch (err) {
        console.error(`❌ Suite Failed: ${file}`, err);
        process.exit(1);
      }
    }
  }

  console.log('\n====================================================');
  console.log(`🎉 ALL ACTIVE TEST SUITES COMPLETED: ${passedSuites}/${totalSuites} SUITES PASSED`);
  console.log('====================================================\n');
}

runAllTests().catch((err) => {
  console.error('Test Runner Error:', err);
  process.exit(1);
});
