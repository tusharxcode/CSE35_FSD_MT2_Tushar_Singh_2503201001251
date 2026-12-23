import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  getCart,
  getCartSummary,
  getProducts,
  removeCartItem,
  searchProducts,
  updateCartItem,
} from './api/api';
import Navbar from './components/Navbar';
import ProductGrid from './components/ProductGrid';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';

const EMPTY_SUMMARY = {
  itemCount: 0,
  totalQuantity: 0,
  subtotal: 0,
  discount: 0,
  taxableAmount: 0,
  taxRate: 0.08,
  tax: 0,
  shipping: 0,
  freeShippingThreshold: 100,
  amountForFreeShipping: 100,
  total: 0,
};

function App() {
  const [products, setProducts] = useState([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [cartItems, setCartItems] = useState([]);
  const [summary, setSummary] = useState(EMPTY_SUMMARY);
  const [busyIds, setBusyIds] = useState(() => new Set());

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [toast, setToast] = useState(null);

  const toastTimerRef = useRef(null);
  const didMountRef = useRef(false);

  const showToast = useCallback((message, type = 'success') => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToast({ message, type });
    toastTimerRef.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const setProductBusy = useCallback((id, busy) => {
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  // Load products (either all or searched via Express backend)
  const loadProducts = useCallback(async (query = '') => {
    setLoadingProducts(true);
    setProductsError('');
    try {
      const trimmed = query.trim();
      const data = trimmed ? await searchProducts(trimmed) : await getProducts();
      const list = Array.isArray(data?.products) ? data.products : [];
      setProducts(list);
      setTotalProducts(typeof data?.total === 'number' ? data.total : list.length);
    } catch (err) {
      setProductsError(err.message || 'Failed to reach Express backend.');
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Load cart and summary from Express backend
  const loadCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([getCart(), getCartSummary()]);
      setCartItems(Array.isArray(cartData?.items) ? cartData.items : []);
      setSummary(summaryData || EMPTY_SUMMARY);
    } catch (err) {
      showToast(err.message || 'Could not load shopping cart.', 'error');
    }
  }, [showToast]);

  // Initial load
  useEffect(() => {
    loadProducts('');
    loadCart();
  }, [loadProducts, loadCart]);

  // Debounced search hitting GET /products/search?q=...
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    const timer = setTimeout(() => {
      setSelectedCategory('all');
      loadProducts(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, loadProducts]);

  // Map productId -> quantity in cart for fast lookup on cards
  const cartMap = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  // Categories derived from loaded products
  const categories = useMemo(() => {
    const set = new Set();
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return ['all', ...Array.from(set)];
  }, [products]);

  const visibleProducts = useMemo(() => {
    if (selectedCategory === 'all') return products;
    return products.filter((p) => p.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleAddToCart = async (productId, quantity = 1) => {
    setProductBusy(productId, true);
    try {
      const data = await addToCart(productId, quantity);
      setCartItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      showToast(data.message || 'Added to cart.');
    } catch (err) {
      showToast(err.message || 'Failed to add item to cart.', 'error');
    } finally {
      setProductBusy(productId, false);
    }
  };

  const handleUpdateQuantity = async (productId, newQuantity) => {
    setProductBusy(productId, true);
    try {
      const data = await updateCartItem(productId, newQuantity);
      setCartItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      if (newQuantity === 0) {
        showToast(data.message || 'Item removed from cart.', 'info');
      }
    } catch (err) {
      showToast(err.message || 'Failed to update quantity.', 'error');
    } finally {
      setProductBusy(productId, false);
    }
  };

  const handleRemoveItem = async (productId) => {
    setProductBusy(productId, true);
    try {
      const data = await removeCartItem(productId);
      setCartItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      showToast(data.message || 'Item removed from cart.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to remove item.', 'error');
    } finally {
      setProductBusy(productId, false);
    }
  };

  const handleClearCart = async () => {
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      showToast('Cart cleared.', 'info');
    } catch (err) {
      showToast(err.message || 'Failed to clear cart.', 'error');
    }
  };

  const handleCheckout = async () => {
    const orderTotal = summary.total.toFixed(2);
    try {
      const data = await clearCart();
      setCartItems(data.items || []);
      setSummary(data.summary || EMPTY_SUMMARY);
      setIsCartOpen(false);
      showToast(`Order placed! Demo checkout total: $${orderTotal}`, 'success');
    } catch (err) {
      showToast(err.message || 'Checkout failed.', 'error');
    }
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  return (
    <div id="top" className="app-shell">
      <Navbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onClearSearch={handleClearSearch}
        cartCount={summary.totalQuantity}
        cartTotal={summary.total}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="main-content container">
        <section className="hero-strip">
          <div>
            <h1 className="page-title">
              {searchQuery.trim()
                ? `Search results for "${searchQuery.trim()}"`
                : 'Discover Everyday Essentials'}
            </h1>
            <p className="page-subtitle">
              {loadingProducts
                ? 'Loading catalog from Express backend...'
                : searchQuery.trim()
                  ? `Showing ${visibleProducts.length} matching ${visibleProducts.length === 1 ? 'product' : 'products'}`
                  : `Showing ${visibleProducts.length} of ${totalProducts} products — free shipping over $100`}
            </p>
          </div>
          {searchQuery.trim() && (
            <button type="button" className="btn btn-secondary" onClick={handleClearSearch}>
              Reset search
            </button>
          )}
        </section>

        {!loadingProducts && !productsError && categories.length > 2 && (
          <nav className="category-bar" aria-label="Filter products by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'All products' : cat.replace(/-/g, ' ')}
              </button>
            ))}
          </nav>
        )}

        <ProductGrid
          products={visibleProducts}
          cartMap={cartMap}
          busyIds={busyIds}
          loading={loadingProducts}
          error={productsError}
          searchQuery={searchQuery}
          onRetry={() => loadProducts(searchQuery)}
          onClearSearch={handleClearSearch}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onViewDetails={(id) => setSelectedProductId(id)}
        />
      </main>

      <footer className="app-footer">
        <div className="container footer-inner">
          <p>
            <strong>ShopCart</strong> — React frontend communicating exclusively with the Express REST API.
          </p>
          <p className="footer-muted">Product data proxied server-side from DummyJSON.</p>
        </div>
      </footer>

      <ProductModal
        productId={selectedProductId}
        quantityInCart={selectedProductId ? cartMap[selectedProductId] || 0 : 0}
        isBusy={selectedProductId ? busyIds.has(selectedProductId) : false}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
        onUpdateQuantity={handleUpdateQuantity}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={summary}
        busyIds={busyIds}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}

export default App;
