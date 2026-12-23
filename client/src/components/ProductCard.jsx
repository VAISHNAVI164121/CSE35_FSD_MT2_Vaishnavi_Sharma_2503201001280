export default function ProductCard({
  product,
  onSelect,
  onAddToCart,
  isAdding,
  cartQuantity,
}) {
  const discountedPrice =
    product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price;

  return (
    <article className="product-card">
      <div className="product-image-wrap" onClick={() => onSelect(product.id)}>
        {product.discountPercentage >= 5 && (
          <span className="discount-pill">
            -{Math.round(product.discountPercentage)}%
          </span>
        )}
        {cartQuantity > 0 && (
          <span className="in-cart-pill">{cartQuantity} in cart</span>
        )}
        <img
          src={product.thumbnail}
          alt={product.title}
          className="product-image"
          loading="lazy"
        />
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span className="product-category">{product.category}</span>
          <span className="product-rating" aria-label={`Rated ${product.rating} out of 5`}>
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
              <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
            </svg>
            {Number(product.rating).toFixed(1)}
          </span>
        </div>

        <h3 className="product-title" onClick={() => onSelect(product.id)}>
          {product.title}
        </h3>

        <p className="product-description">{product.description}</p>

        <div className="product-footer">
          <div className="price-group">
            <span className="price-current">${discountedPrice.toFixed(2)}</span>
            {product.discountPercentage >= 5 && (
              <span className="price-original">${product.price.toFixed(2)}</span>
            )}
          </div>

          <div className="card-actions">
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => onSelect(product.id)}
            >
              Details
            </button>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => onAddToCart(product)}
              disabled={isAdding || product.stock === 0}
            >
              {product.stock === 0
                ? 'Out of stock'
                : isAdding
                  ? 'Adding...'
                  : 'Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
