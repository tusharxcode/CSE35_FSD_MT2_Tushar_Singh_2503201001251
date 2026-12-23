// Centralized API client.
// IMPORTANT: React communicates ONLY with the Express backend — never directly with DummyJSON.

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message = (data && data.error) || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

// Product endpoints
export function getProducts({ limit, skip } = {}) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (skip !== undefined) params.set('skip', String(skip));
  const qs = params.toString();
  return request(qs ? `/products?${qs}` : '/products');
}

export function getProductById(id) {
  return request(`/products/${encodeURIComponent(id)}`);
}

export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

// Cart endpoints
export function getCart() {
  return request('/cart');
}

export function getCartSummary() {
  return request('/cart/summary');
}

export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItem(productId, quantity) {
  return request(`/cart/${encodeURIComponent(productId)}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

export function removeCartItem(productId) {
  return request(`/cart/${encodeURIComponent(productId)}`, {
    method: 'DELETE',
  });
}

export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}
