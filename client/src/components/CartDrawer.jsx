import { useEffect } from 'react';
import CartItem from './CartItem';
import CartSummary from './CartSummary';

export default function CartDrawer({
  isOpen,
  items,
  summary,
  busyId,
  clearing,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div className="drawer-header">
          <div>
            <h2 className="drawer-title">Your Cart</h2>
            <p className="drawer-subtitle">
              {summary?.totalQuantity || 0}{' '}
              {(summary?.totalQuantity || 0) === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            className="modal-close drawer-close"
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="empty-cart">
              <div className="empty-cart-icon">🛒</div>
              <h3>Your cart is empty</h3>
              <p>Browse our catalog and add items you love.</p>
              <button className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="cart-items-list">
              {items.map((item) => (
                <CartItem
                  key={item.id}
                  item={item}
                  busy={clearing || busyId === item.id}
                  onUpdateQuantity={onUpdateQuantity}
                  onRemove={onRemoveItem}
                />
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary
              summary={summary}
              onCheckout={onCheckout}
              onClearCart={onClearCart}
              busy={clearing}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
