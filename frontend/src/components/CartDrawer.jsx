import React, { useEffect, useState } from 'react';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

function CartDrawer({
  isOpen,
  items,
  summary,
  busyIds,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setConfirmClear(false);
      return;
    }
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEmpty = items.length === 0;

  return (
    <div className="drawer-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Shopping cart">
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Your Cart</h2>
            <p className="drawer-subtitle">
              {summary?.totalQuantity || 0} {(summary?.totalQuantity || 0) === 1 ? 'item' : 'items'}
            </p>
          </div>

          <div className="drawer-header-actions">
            {!isEmpty && !confirmClear && (
              <button
                type="button"
                className="link-danger"
                onClick={() => setConfirmClear(true)}
              >
                Clear cart
              </button>
            )}
            {!isEmpty && confirmClear && (
              <div className="confirm-clear">
                <span>Clear all?</span>
                <button
                  type="button"
                  className="btn-inline-danger"
                  onClick={async () => {
                    await onClearCart();
                    setConfirmClear(false);
                  }}
                >
                  Yes
                </button>
                <button
                  type="button"
                  className="btn-inline-cancel"
                  onClick={() => setConfirmClear(false)}
                >
                  No
                </button>
              </div>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close cart">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div className="drawer-body">
          {isEmpty ? (
            <div className="cart-empty">
              <span className="cart-empty-icon" aria-hidden="true">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="8" cy="21" r="1" />
                  <circle cx="19" cy="21" r="1" />
                  <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
                </svg>
              </span>
              <h3>Your cart is empty</h3>
              <p>Browse our products and add something you like.</p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="cart-item-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  isBusy={busyIds.has(item.id)}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </ul>
          )}
        </div>

        <div className="drawer-footer">
          <CartSummary summary={summary} isEmpty={isEmpty} onCheckout={onCheckout} />
        </div>
      </aside>
    </div>
  );
}

export default CartDrawer;
