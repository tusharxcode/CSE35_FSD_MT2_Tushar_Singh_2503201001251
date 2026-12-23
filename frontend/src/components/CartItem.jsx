import React from 'react';

function CartItem({ item, isBusy, onUpdateQuantity, onRemove }) {
  const discount = Number(item.discountPercentage) || 0;
  const unitPrice = item.price * (1 - discount / 100);
  const lineTotal = unitPrice * item.quantity;

  return (
    <li className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-info">
        <div className="cart-item-top">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            type="button"
            className="icon-btn icon-btn-danger"
            disabled={isBusy}
            onClick={() => onRemove(item.id)}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>

        <p className="cart-item-meta">
          ${unitPrice.toFixed(2)} each
          {discount >= 1 && (
            <span className="cart-item-original"> ${item.price.toFixed(2)}</span>
          )}
        </p>

        <div className="cart-item-bottom">
          <div className="card-stepper stepper-sm">
            <button
              type="button"
              className="stepper-btn"
              disabled={isBusy}
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span className="stepper-count">{item.quantity}</span>
            <button
              type="button"
              className="stepper-btn"
              disabled={isBusy || item.quantity >= item.stock}
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>
          <span className="cart-item-total">${lineTotal.toFixed(2)}</span>
        </div>
      </div>
    </li>
  );
}

export default CartItem;
