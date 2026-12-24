import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAX_CART_QUANTITY, normalizeCartQuantity } from '../src/lib/cart-quantity';

test('cart quantity normalization keeps values finite, integer, and capped', () => {
  assert.equal(normalizeCartQuantity(99), MAX_CART_QUANTITY);
  assert.equal(normalizeCartQuantity(2.9), 2);
  assert.equal(normalizeCartQuantity(0), 1);
  assert.equal(normalizeCartQuantity(Number.NaN), 1);
  assert.equal(normalizeCartQuantity(Number.POSITIVE_INFINITY), 1);
});
