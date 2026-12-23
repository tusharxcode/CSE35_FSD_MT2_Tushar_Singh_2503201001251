import React from 'react';
import ProductCard from './ProductCard';

function ProductGrid({
  products,
  cartMap,
  busyIds,
  loading,
  error,
  searchQuery,
  onRetry,
  onClearSearch,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="product-card skeleton-card">
            <div className="skeleton skeleton-media" />
            <div className="product-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line medium" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box state-error" role="alert">
        <h2>Couldn&apos;t load products</h2>
        <p>{error}</p>
        <p className="state-hint">
          Make sure the Express backend is running at <code>http://localhost:5000</code>.
        </p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state-box">
        <h2>No matching products</h2>
        <p>
          We couldn&apos;t find any products matching <strong>&ldquo;{searchQuery}&rdquo;</strong>.
        </p>
        <button type="button" className="btn btn-secondary" onClick={onClearSearch}>
          Show all products
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={cartMap[product.id] || 0}
          isBusy={busyIds.has(product.id)}
          onAddToCart={onAddToCart}
          onUpdateQuantity={onUpdateQuantity}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}

export default ProductGrid;
