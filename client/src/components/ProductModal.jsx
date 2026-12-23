import { useEffect, useState } from 'react';
import { fetchProductById } from '../api/api';

export default function ProductModal({ productId, onClose, onAddToCart }) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Fetch fresh product details from GET /products/:id on Express backend
  useEffect(() => {
    if (!productId) return;
    let cancelled = false;

    setLoading(true);
    setError('');
    setActiveImage(0);
    setQuantity(1);

    fetchProductById(productId)
      .then((data) => {
        if (!cancelled) setProduct(data);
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

  // Close on Escape key & lock body scroll
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const handleAdd = async () => {
    if (!product) return;
    setSubmitting(true);
    await onAddToCart(product, quantity);
    setSubmitting(false);
    onClose();
  };

  const images =
    product?.images && product.images.length > 0
      ? product.images
      : product?.thumbnail
        ? [product.thumbnail]
        : [];

  const discountedPrice = product
    ? product.discountPercentage > 0
      ? product.price * (1 - product.discountPercentage / 100)
      : product.price
    : 0;

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
    >
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          ×
        </button>

        {loading ? (
          <div className="modal-state">
            <div className="spinner" />
            <p>Loading product details...</p>
          </div>
        ) : error ? (
          <div className="modal-state">
            <p className="text-danger">{error}</p>
            <button className="btn btn-primary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          product && (
            <div className="modal-grid">
              <div className="modal-gallery">
                <div className="modal-main-img">
                  <img src={images[activeImage]} alt={product.title} />
                </div>
                {images.length > 1 && (
                  <div className="modal-thumbs">
                    {images.map((src, idx) => (
                      <button
                        key={src}
                        type="button"
                        className={`thumb-btn ${idx === activeImage ? 'active' : ''}`}
                        onClick={() => setActiveImage(idx)}
                        aria-label={`View image ${idx + 1}`}
                      >
                        <img src={src} alt={`${product.title} ${idx + 1}`} />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="modal-info">
                <div className="modal-tags">
                  <span className="tag">{product.category}</span>
                  {product.brand && <span className="tag tag-soft">{product.brand}</span>}
                </div>

                <h2 className="modal-title">{product.title}</h2>

                <div className="modal-rating-row">
                  <span className="product-rating">
                    ★ {Number(product.rating).toFixed(1)}
                  </span>
                  <span className="stock-label">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : 'Out of stock'}
                  </span>
                </div>

                <div className="modal-price-row">
                  <span className="modal-price">${discountedPrice.toFixed(2)}</span>
                  {product.discountPercentage > 0 && (
                    <>
                      <span className="price-original">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="discount-badge-inline">
                        Save {Math.round(product.discountPercentage)}%
                      </span>
                    </>
                  )}
                </div>

                <p className="modal-desc">{product.description}</p>

                <div className="modal-specs">
                  {product.warrantyInformation && (
                    <div>
                      <strong>Warranty:</strong> {product.warrantyInformation}
                    </div>
                  )}
                  {product.shippingInformation && (
                    <div>
                      <strong>Shipping:</strong> {product.shippingInformation}
                    </div>
                  )}
                  {product.returnPolicy && (
                    <div>
                      <strong>Returns:</strong> {product.returnPolicy}
                    </div>
                  )}
                </div>

                <div className="modal-actions">
                  <div className="qty-control">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span>{quantity}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock || 99, q + 1))
                      }
                      disabled={quantity >= (product.stock || 99)}
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>

                  <button
                    className="btn btn-primary btn-lg modal-add-btn"
                    onClick={handleAdd}
                    disabled={submitting || product.stock === 0}
                  >
                    {product.stock === 0
                      ? 'Out of Stock'
                      : submitting
                        ? 'Adding...'
                        : `Add to Cart · $${(discountedPrice * quantity).toFixed(2)}`}
                  </button>
                </div>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}
