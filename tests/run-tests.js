/**
 * ====================================================
 * CUSTOM TEST RUNNER
 * ====================================================
 * Script untuk run tests dengan opsi tambahan.
 * 
 * Usage:
 * - npm run test:quick
 * - node tests/run-tests.js --quick
 */

const { spawn } = require('child_process');

const args = process.argv.slice(2);
const isQuick = args.includes('--quick');

let jestArgs = ['--config', 'tests/jest.config.js'];

if (isQuick) {
  console.log('🚀 Running quick tests (Health & Auth only)...\n');
  jestArgs.push('--testNamePattern', '(Health Check|Authentication)');
} else {
  console.log('🧪 Running all tests...\n');
}

const jest = spawn('npx', ['jest', ...jestArgs], {
  stdio: 'inherit',
  shell: true
});

jest.on('close', (code) => {
  process.exit(code);
});
