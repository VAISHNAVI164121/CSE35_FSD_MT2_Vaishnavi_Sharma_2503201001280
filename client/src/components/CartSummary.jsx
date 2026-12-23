export default function CartSummary({ summary, onCheckout, onClearCart, busy }) {
  if (!summary) return null;

  const freeShippingRemaining = Math.max(
    0,
    (summary.freeShippingThreshold || 100) - (summary.discountedSubtotal || 0)
  );
  const freeShippingProgress = Math.min(
    100,
    ((summary.discountedSubtotal || 0) / (summary.freeShippingThreshold || 100)) * 100
  );

  return (
    <div className="cart-summary">
      {summary.totalItems > 0 && (
        <div className="shipping-banner">
          {freeShippingRemaining === 0 ? (
            <span className="shipping-unlocked">
              🎉 You unlocked <strong>FREE shipping!</strong>
            </span>
          ) : (
            <span>
              Add <strong>${freeShippingRemaining.toFixed(2)}</strong> more for free shipping
            </span>
          )}
          <div className="shipping-progress">
            <div
              className="shipping-progress-fill"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="summary-rows">
        <div className="summary-row">
          <span>
            Items ({summary.totalItems} unique, {summary.totalQuantity} total)
          </span>
          <span>${summary.subtotal.toFixed(2)}</span>
        </div>

        {summary.discountTotal > 0 && (
          <div className="summary-row discount-row">
            <span>Discount savings</span>
            <span>−${summary.discountTotal.toFixed(2)}</span>
          </div>
        )}

        <div className="summary-row">
          <span>Estimated tax ({Math.round((summary.taxRate || 0.08) * 100)}%)</span>
          <span>${summary.tax.toFixed(2)}</span>
        </div>

        <div className="summary-row">
          <span>Shipping</span>
          <span>
            {summary.shipping === 0 ? (
              <strong className="text-accent">FREE</strong>
            ) : (
              `$${summary.shipping.toFixed(2)}`
            )}
          </span>
        </div>

        <div className="summary-divider" />

        <div className="summary-row summary-total">
          <span>Total</span>
          <span>${summary.grandTotal.toFixed(2)}</span>
        </div>
      </div>

      <button
        className="btn btn-primary btn-lg summary-checkout-btn"
        onClick={onCheckout}
        disabled={busy || summary.totalItems === 0}
      >
        Proceed to Checkout
      </button>

      <button
        className="btn btn-danger-ghost btn-sm summary-clear-btn"
        onClick={onClearCart}
        disabled={busy || summary.totalItems === 0}
      >
        Clear Entire Cart
      </button>
    </div>
  );
}
