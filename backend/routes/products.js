const express = require('express');
const {
  fetchAllProducts,
  fetchProductById,
  searchProducts,
} = require('../services/productService');

const router = express.Router();

// GET /products - Get all products
router.get('/', async (req, res, next) => {
  try {
    const limit = req.query.limit !== undefined ? Number(req.query.limit) : undefined;
    const skip = req.query.skip !== undefined ? Number(req.query.skip) : undefined;

    if (limit !== undefined && (!Number.isInteger(limit) || limit < 0)) {
      return res.status(400).json({ error: 'Query parameter "limit" must be a non-negative integer.' });
    }
    if (skip !== undefined && (!Number.isInteger(skip) || skip < 0)) {
      return res.status(400).json({ error: 'Query parameter "skip" must be a non-negative integer.' });
    }

    const data = await fetchAllProducts({ limit, skip });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/search?q=phone - Search products
// IMPORTANT: Must be defined BEFORE GET /:id so "search" is not treated as an :id parameter.
router.get('/search', async (req, res, next) => {
  try {
    const query = String(req.query.q || '').trim();
    if (!query) {
      const allData = await fetchAllProducts();
      return res.json(allData);
    }

    const data = await searchProducts(query);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Get product by id
router.get('/:id', async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'Product ID must be a positive integer.' });
    }

    const product = await fetchProductById(id);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${req.params.id} not found.` });
    }
    next(err);
  }
});

module.exports = router;
