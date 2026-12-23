import ProductCard from './ProductCard';

export default function ProductList({
  products,
  loading,
  error,
  searchQuery,
  addingId,
  cartMap,
  onSelectProduct,
  onAddToCart,
  onRetry,
  onClearSearch,
}) {
  if (loading) {
    return (
      <div className="product-grid" aria-busy="true" aria-label="Loading products">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="product-card skeleton-card">
            <div className="skeleton skeleton-img" />
            <div className="product-body">
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line medium" />
              <div className="skeleton skeleton-btn" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state-box error-box" role="alert">
        <div className="state-icon">⚠️</div>
        <h3>Could not load products</h3>
        <p>{error}</p>
        <p className="state-hint">
          Make sure the Express server is running on <code>http://localhost:5000</code>.
        </p>
        <button className="btn btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state-box">
        <div className="state-icon">🔍</div>
        <h3>No products found</h3>
        <p>
          {searchQuery
            ? `No items matched "${searchQuery}". Try another keyword.`
            : 'No products are currently available.'}
        </p>
        {searchQuery && (
          <button className="btn btn-primary" onClick={onClearSearch}>
            View All Products
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelectProduct}
          onAddToCart={onAddToCart}
          isAdding={addingId === product.id}
          cartQuantity={cartMap[product.id] || 0}
        />
      ))}
    </div>
  );
}
