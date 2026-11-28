import test from 'node:test';
import assert from 'node:assert/strict';
import { isExternalExtensionError } from './extensionGuard';

test('isExternalExtensionError detects MetaMask inpage.js connection error', () => {
  assert.equal(
    isExternalExtensionError({
      message: 'Failed to connect to MetaMask',
      stack:
        'i: Failed to connect to MetaMask\n    at Object.connect (chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn/scripts/inpage.js:9:5361)',
    }),
    true,
  );
});

test('isExternalExtensionError detects chrome/moz/safari extension filenames', () => {
  assert.equal(
    isExternalExtensionError({
      filename: 'chrome-extension://nkbihfbeogaeaoehlefnkodbefgpgknn/scripts/inpage.js',
      message: 'Script error',
    }),
    true,
  );
  assert.equal(
    isExternalExtensionError({
      filename: 'moz-extension://abc-123/content.js',
      message: 'Extension context invalidated',
    }),
    true,
  );
});

test('isExternalExtensionError does not suppress real application errors', () => {
  assert.equal(
    isExternalExtensionError({
      filename: 'http://localhost:3000/src/App.tsx',
      message: 'Cannot read properties of undefined',
      stack: 'TypeError: Cannot read properties of undefined\n    at App (http://localhost:3000/src/App.tsx:42:10)',
    }),
    false,
  );
});
