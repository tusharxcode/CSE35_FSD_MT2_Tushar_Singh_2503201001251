import React from 'react';

function CartSummary({ summary, onCheckout, isEmpty }) {
  const {
    totalQuantity = 0,
    subtotal = 0,
    discount = 0,
    taxRate = 0.08,
    tax = 0,
    shipping = 0,
    freeShippingThreshold = 100,
    amountForFreeShipping = 100,
    total = 0,
  } = summary || {};

  const progress = Math.min(
    100,
    Math.round(((freeShippingThreshold - amountForFreeShipping) / freeShippingThreshold) * 100)
  );

  return (
    <div className="cart-summary">
      {!isEmpty && (
        <div className="shipping-bar-wrap">
          {amountForFreeShipping > 0 ? (
            <p className="shipping-bar-text">
              Add <strong>${amountForFreeShipping.toFixed(2)}</strong> more for{' '}
              <strong>FREE shipping</strong>
            </p>
          ) : (
            <p className="shipping-bar-text shipping-unlocked">
              You&apos;ve unlocked <strong>FREE shipping!</strong>
            </p>
          )}
          <div className="shipping-track" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
            <div className="shipping-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Subtotal ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})</dt>
          <dd>${subtotal.toFixed(2)}</dd>
        </div>
        {discount > 0 && (
          <div className="summary-row summary-discount">
            <dt>Discount savings</dt>
            <dd>−${discount.toFixed(2)}</dd>
          </div>
        )}
        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>{isEmpty ? '$0.00' : shipping === 0 ? <span className="free-text">FREE</span> : `$${shipping.toFixed(2)}`}</dd>
        </div>
        <div className="summary-row">
          <dt>Estimated tax ({Math.round(taxRate * 100)}%)</dt>
          <dd>${tax.toFixed(2)}</dd>
        </div>
        <div className="summary-row summary-total">
          <dt>Total</dt>
          <dd>${total.toFixed(2)}</dd>
        </div>
      </dl>

      <button
        type="button"
        className="btn btn-primary btn-lg btn-block"
        disabled={isEmpty}
        onClick={onCheckout}
      >
        Checkout — ${total.toFixed(2)}
      </button>
    </div>
  );
}

export default CartSummary;
