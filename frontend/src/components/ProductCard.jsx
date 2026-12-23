import React from 'react';

function ProductCard({
  product,
  quantityInCart,
  isBusy,
  onAddToCart,
  onUpdateQuantity,
  onViewDetails,
}) {
  const discount = Number(product.discountPercentage) || 0;
  const discountedPrice = product.price * (1 - discount / 100);
  const outOfStock = product.stock === 0;

  return (
    <article className="product-card">
      <div className="product-media" onClick={() => onViewDetails(product.id)}>
        {discount >= 5 && (
          <span className="discount-badge">-{Math.round(discount)}%</span>
        )}
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
          className="product-image"
        />
        <button
          type="button"
          className="quick-view-btn"
          onClick={(e) => {
            e.stopPropagation();
            onViewDetails(product.id);
          }}
        >
          Quick view
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3 className="product-title" onClick={() => onViewDetails(product.id)}>
          {product.title}
        </h3>

        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="price-block">
            <span className="price-current">${discountedPrice.toFixed(2)}</span>
            {discount >= 1 && (
              <span className="price-original">${product.price.toFixed(2)}</span>
            )}
          </div>

          {outOfStock ? (
            <button type="button" className="btn btn-disabled" disabled>
              Out of stock
            </button>
          ) : quantityInCart > 0 ? (
            <div className="card-stepper" aria-label={`Quantity of ${product.title} in cart`}>
              <button
                type="button"
                className="stepper-btn"
                disabled={isBusy}
                onClick={() => onUpdateQuantity(product.id, quantityInCart - 1)}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span className="stepper-count">{quantityInCart}</span>
              <button
                type="button"
                className="stepper-btn"
                disabled={isBusy || quantityInCart >= product.stock}
                onClick={() => onUpdateQuantity(product.id, quantityInCart + 1)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-primary"
              disabled={isBusy}
              onClick={() => onAddToCart(product.id)}
            >
              {isBusy ? 'Adding...' : 'Add to cart'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
