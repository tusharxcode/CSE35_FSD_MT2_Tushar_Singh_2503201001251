const express = require('express');
const cors = require('cors');

const productsRouter = require('./routes/products');
const cartRouter = require('./routes/cart');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Shopping Cart Express API is running.',
    endpoints: [
      'GET    /products',
      'GET    /products/search?q=phone',
      'GET    /products/:id',
      'POST   /cart',
      'GET    /cart',
      'PUT    /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/',
      'GET    /cart/summary',
    ],
  });
});

// Mount API routes
app.use('/products', productsRouter);
app.use('/cart', cartRouter);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Server Error:', err.message);
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 502;
  res.status(status).json({
    error: err.message || 'Internal server error while communicating with product data source.',
  });
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
