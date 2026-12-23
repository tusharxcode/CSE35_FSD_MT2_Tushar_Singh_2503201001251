import React, { useEffect, useState } from 'react';
import { getProductById } from '../api/api';

function ProductModal({ productId, quantityInCart, isBusy, onClose, onAddToCart, onUpdateQuantity }) {
  const [product, setProduct] = useState(null);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!productId) return;
    let cancelled = false;
    setLoading(true);
    setError('');
    setQty(1);

    getProductById(productId)
      .then((data) => {
        if (cancelled) return;
        setProduct(data);
        setActiveImage(data.thumbnail || (data.images && data.images[0]) || '');
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [productId]);

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  if (!productId) return null;

  const discount = product ? Number(product.discountPercentage) || 0 : 0;
  const discountedPrice = product ? product.price * (1 - discount / 100) : 0;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Product details">
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close product details">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        {loading && (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details...</p>
          </div>
        )}

        {error && (
          <div className="modal-state">
            <p className="error-text">{error}</p>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}

        {!loading && !error && product && (
          <div className="modal-content">
            <div className="modal-gallery">
              <div className="modal-main-image-wrap">
                {discount >= 5 && (
                  <span className="discount-badge">-{Math.round(discount)}%</span>
                )}
                <img src={activeImage} alt={product.title} className="modal-main-image" />
              </div>
              {product.images && product.images.length > 1 && (
                <div className="modal-thumbs">
                  {product.images.slice(0, 5).map((img, i) => (
                    <button
                      type="button"
                      key={img + i}
                      className={`modal-thumb ${activeImage === img ? 'active' : ''}`}
                      onClick={() => setActiveImage(img)}
                    >
                      <img src={img} alt={`${product.title} view ${i + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <div className="modal-badges">
                <span className="pill">{product.category}</span>
                {product.brand && <span className="pill pill-muted">{product.brand}</span>}
              </div>

              <h2 className="modal-title">{product.title}</h2>

              <div className="modal-rating-row">
                <span className="product-rating">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  {Number(product.rating || 0).toFixed(1)}
                </span>
                <span className={`stock-label ${product.stock > 0 ? 'in-stock' : 'out-stock'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </span>
              </div>

              <p className="modal-description">{product.description}</p>

              <div className="modal-price-row">
                <span className="modal-price">${discountedPrice.toFixed(2)}</span>
                {discount >= 1 && (
                  <>
                    <span className="price-original">${product.price.toFixed(2)}</span>
                    <span className="savings-tag">Save {Math.round(discount)}%</span>
                  </>
                )}
              </div>

              <div className="modal-specs">
                {product.sku && (
                  <div><span>SKU</span><strong>{product.sku}</strong></div>
                )}
                {product.shippingInformation && (
                  <div><span>Shipping</span><strong>{product.shippingInformation}</strong></div>
                )}
                {product.warrantyInformation && (
                  <div><span>Warranty</span><strong>{product.warrantyInformation}</strong></div>
                )}
                {product.returnPolicy && (
                  <div><span>Returns</span><strong>{product.returnPolicy}</strong></div>
                )}
              </div>

              <div className="modal-actions">
                {product.stock === 0 ? (
                  <button type="button" className="btn btn-disabled btn-lg" disabled>
                    Out of stock
                  </button>
                ) : (
                  <>
                    <div className="card-stepper stepper-lg">
                      <button
                        type="button"
                        className="stepper-btn"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        aria-label="Decrease quantity to add"
                      >
                        −
                      </button>
                      <span className="stepper-count">{qty}</span>
                      <button
                        type="button"
                        className="stepper-btn"
                        onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                        aria-label="Increase quantity to add"
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="btn btn-primary btn-lg flex-1"
                      disabled={isBusy}
                      onClick={async () => {
                        await onAddToCart(product.id, qty);
                        onClose();
                      }}
                    >
                      {isBusy ? 'Adding...' : `Add ${qty} to cart`}
                    </button>
                  </>
                )}
              </div>

              {quantityInCart > 0 && (
                <div className="in-cart-note">
                  <span>Currently {quantityInCart} in your cart.</span>
                  <button
                    type="button"
                    className="link-danger"
                    onClick={() => onUpdateQuantity(product.id, 0)}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductModal;
