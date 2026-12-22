import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PRODUCTS } from '../src/data/products';
import { useCartStore } from '../src/store/cart-store';

test('cart quantities are finite integers capped at ten per item', () => {
  const product = PRODUCTS.find(
    (candidate) => candidate.availableSizes.length > 0 && candidate.variants.length > 0
  );
  assert.ok(product, 'a product with at least one size and variant should exist');

  const variant = product.variants[0];
  const size = product.availableSizes[0];
  const itemId = `${product.id}__${size}__${variant.id}`;

  useCartStore.setState({ items: [], isDrawerOpen: false });
  useCartStore.getState().addItem(product, size, variant.name, variant.hex, 99);
  assert.equal(useCartStore.getState().items[0]?.quantity, 10);

  useCartStore.getState().updateQuantity(itemId, 2.9);
  assert.equal(useCartStore.getState().items[0]?.quantity, 2);

  useCartStore.getState().updateQuantity(itemId, Number.NaN);
  assert.equal(useCartStore.getState().items.length, 0);
});
