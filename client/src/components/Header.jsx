import { useState, useEffect } from 'react';

export default function Header({
  searchQuery,
  onSearch,
  onReset,
  cartCount,
  onOpenCart,
}) {
  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch(inputValue.trim());
  };

  const handleClear = () => {
    setInputValue('');
    onSearch('');
  };

  return (
    <header className="header">
      <div className="container header-inner">
        <button className="brand" onClick={onReset} aria-label="ShopCart Home">
          <span className="brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
          </span>
          <span className="brand-text">ShopCart</span>
        </button>

        <form className="search-form" onSubmit={handleSubmit} role="search">
          <span className="search-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, watch)..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            aria-label="Search products"
          />
          {inputValue && (
            <button
              type="button"
              className="search-clear"
              onClick={handleClear}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
          <button type="submit" className="btn btn-primary search-btn">
            Search
          </button>
        </form>

        <button
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open cart, ${cartCount} items`}
        >
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
          </svg>
          <span className="cart-trigger-label">Cart</span>
          <span className={`cart-badge ${cartCount > 0 ? 'has-items' : ''}`}>
            {cartCount}
          </span>
        </button>
      </div>
    </header>
  );
}
