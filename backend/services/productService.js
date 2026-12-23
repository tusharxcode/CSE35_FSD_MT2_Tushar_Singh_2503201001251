// Shared helper for fetching product data from DummyJSON (server-side only).
// React never calls DummyJSON directly.

const DUMMY_JSON_BASE = 'https://dummyjson.com/products';
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

const cache = new Map();

async function fetchJson(url) {
  const now = Date.now();
  const cached = cache.get(url);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`DummyJSON responded with status ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const data = await response.json();
  cache.set(url, { data, timestamp: now });
  return data;
}

async function fetchAllProducts({ limit, skip } = {}) {
  const params = new URLSearchParams();
  if (limit !== undefined) params.set('limit', String(limit));
  if (skip !== undefined) params.set('skip', String(skip));
  const qs = params.toString();
  const url = qs ? `${DUMMY_JSON_BASE}?${qs}` : DUMMY_JSON_BASE;
  return fetchJson(url);
}

async function fetchProductById(id) {
  return fetchJson(`${DUMMY_JSON_BASE}/${encodeURIComponent(id)}`);
}

async function searchProducts(query) {
  const url = `${DUMMY_JSON_BASE}/search?q=${encodeURIComponent(query)}`;
  return fetchJson(url);
}

module.exports = {
  fetchAllProducts,
  fetchProductById,
  searchProducts,
};
