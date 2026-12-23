const express = require('express');
const cartStore = require('../data/cartStore');
const { fetchProductById } = require('../services/productService');

const router = express.Router();

// GET /cart/summary - Get cart summary (subtotal, discount, tax, shipping, total)
// Declared before /:id routes for clarity and safety.
router.get('/summary', (req, res) => {
  res.json(cartStore.getSummary());
});

// GET /cart - Show all items in the cart
router.get('/', (req, res) => {
  const items = cartStore.getItems();
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
  res.json({
    items,
    itemCount: items.length,
    totalQuantity,
  });
});

// POST /cart - Add an item to the cart
router.post('/', async (req, res, next) => {
  try {
    const rawProductId = req.body.productId ?? req.body.id;
    const rawQuantity = req.body.quantity ?? 1;

    const productId = Number(rawProductId);
    const quantity = Number(rawQuantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'A valid positive integer "productId" is required.' });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: '"quantity" must be a positive integer.' });
    }

    // Fetch authoritative product details from DummyJSON via backend service
    const product = await fetchProductById(productId);
    if (product.stock === 0) {
      return res.status(409).json({ error: `"${product.title}" is currently out of stock.` });
    }

    const { item, updated, hitLimit } = cartStore.addOrIncrementItem(product, quantity);

    res.status(updated ? 200 : 201).json({
      message: hitLimit
        ? `Added maximum available stock (${item.stock}) for "${item.title}".`
        : updated
          ? `Updated quantity for "${item.title}".`
          : `Added "${item.title}" to cart.`,
      item,
      items: cartStore.getItems(),
      summary: cartStore.getSummary(),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    next(err);
  }
});

// PUT /cart/:id - Update quantity of an item in the cart
router.put('/:id', (req, res) => {
  const productId = Number(req.params.id);
  const quantity = Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Product ID must be a positive integer.' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: '"quantity" must be a non-negative integer.' });
  }

  const result = cartStore.updateItemQuantity(productId, quantity);
  if (!result) {
    return res.status(404).json({ error: `Product ID ${productId} is not in the cart.` });
  }

  const { item, removed, hitLimit } = result;
  res.json({
    message: removed
      ? `Removed "${item.title}" from cart.`
      : hitLimit
        ? `Quantity capped at available stock (${item.stock}).`
        : `Updated quantity for "${item.title}" to ${item.quantity}.`,
    item,
    items: cartStore.getItems(),
    summary: cartStore.getSummary(),
  });
});

// DELETE /cart/:id - Remove a single item from the cart
router.delete('/:id', (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Product ID must be a positive integer.' });
  }

  const removed = cartStore.removeItem(productId);
  if (!removed) {
    return res.status(404).json({ error: `Product ID ${productId} is not in the cart.` });
  }

  res.json({
    message: `Removed "${removed.title}" from cart.`,
    removedItem: removed,
    items: cartStore.getItems(),
    summary: cartStore.getSummary(),
  });
});

// DELETE /cart/ - Delete (clear) the entire cart
router.delete('/', (req, res) => {
  cartStore.clearCart();
  res.json({
    message: 'Cart cleared.',
    items: [],
    summary: cartStore.getSummary(),
  });
});

module.exports = router;
