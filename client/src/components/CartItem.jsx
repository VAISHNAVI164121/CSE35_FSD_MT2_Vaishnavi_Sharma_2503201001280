export default function CartItem({
  item,
  busy,
  onUpdateQuantity,
  onRemove,
}) {
  const unitDiscounted =
    item.discountPercentage > 0
      ? item.price * (1 - item.discountPercentage / 100)
      : item.price;
  const lineTotal = unitDiscounted * item.quantity;

  return (
    <div className="cart-item">
      <img src={item.thumbnail} alt={item.title} className="cart-item-img" />

      <div className="cart-item-details">
        <div className="cart-item-top">
          <h4 className="cart-item-title">{item.title}</h4>
          <button
            className="cart-item-remove"
            onClick={() => onRemove(item.id)}
            disabled={busy}
            aria-label={`Remove ${item.title} from cart`}
            title="Remove item"
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h18" />
              <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
              <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
            </svg>
          </button>
        </div>

        <div className="cart-item-unit-price">
          ${unitDiscounted.toFixed(2)} each
          {item.discountPercentage >= 5 && (
            <span className="price-original small"> ${item.price.toFixed(2)}</span>
          )}
        </div>

        <div className="cart-item-bottom">
          <div className="qty-control qty-sm">
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
              disabled={busy}
              aria-label={`Decrease quantity of ${item.title}`}
            >
              −
            </button>
            <span aria-live="polite">{item.quantity}</span>
            <button
              type="button"
              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
              disabled={busy || (item.stock && item.quantity >= item.stock)}
              aria-label={`Increase quantity of ${item.title}`}
            >
              +
            </button>
          </div>

          <span className="cart-item-total">${lineTotal.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
