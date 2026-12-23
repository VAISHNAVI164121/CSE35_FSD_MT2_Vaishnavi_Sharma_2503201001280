import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  addToCart,
  clearCart,
  fetchCart,
  fetchCartSummary,
  fetchProducts,
  removeCartItem,
  searchProducts,
  updateCartQuantity,
} from './api/api';
import Header from './components/Header';
import ProductList from './components/ProductList';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import Toast from './components/Toast';
import './App.css';

export default function App() {
  // Product state
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortBy, setSortBy] = useState('featured');

  // Product modal state
  const [selectedProductId, setSelectedProductId] = useState(null);

  // Cart state
  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [addingId, setAddingId] = useState(null);
  const [busyCartId, setBusyCartId] = useState(null);
  const [clearingCart, setClearingCart] = useState(false);

  // Toast notification state
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setToast(null);
    }, 3000);
  }, []);

  useEffect(() => {
    return () => clearTimeout(toastTimer.current);
  }, []);

  // Load products (all or search query) from Express backend
  const loadProducts = useCallback(async (query = '') => {
    setLoading(true);
    setError('');
    try {
      const data = query ? await searchProducts(query) : await fetchProducts(30, 0);
      setProducts(data.products || []);
      setSelectedCategory('all');
    } catch (err) {
      setError(err.message);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Sync cart & summary from Express backend (GET /cart & GET /cart/summary)
  const syncCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch (err) {
      console.error('Failed to sync cart:', err.message);
    }
  }, []);

  useEffect(() => {
    loadProducts('');
    syncCart();
  }, [loadProducts, syncCart]);

  // Refresh GET /cart/summary whenever cart drawer opens
  const handleOpenCart = async () => {
    setIsCartOpen(true);
    try {
      const summaryData = await fetchCartSummary();
      setCartSummary(summaryData);
    } catch {
      // Keep existing summary if transient error
    }
  };

  // Search handler (GET /products/search?q=...)
  const handleSearch = (query) => {
    setSearchQuery(query);
    loadProducts(query);
  };

  const handleReset = () => {
    setSearchQuery('');
    setSelectedCategory('all');
    setSortBy('featured');
    loadProducts('');
  };

  // Add item to cart (POST /cart)
  const handleAddToCart = async (product, quantity = 1) => {
    setAddingId(product.id);
    try {
      const data = await addToCart(product.id, quantity);
      setCartItems(data.cart || []);
      setCartSummary(data.summary || null);
      showToast(`Added ${quantity} × "${product.title}" to cart`);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setAddingId(null);
    }
  };

  // Update quantity (PUT /cart/:id)
  const handleUpdateQuantity = async (id, nextQuantity) => {
    setBusyCartId(id);
    try {
      const data = await updateCartQuantity(id, nextQuantity);
      setCartItems(data.cart || []);
      setCartSummary(data.summary || null);
      if (nextQuantity === 0) {
        showToast('Item removed from cart', 'info');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyCartId(null);
    }
  };

  // Remove single item (DELETE /cart/:id)
  const handleRemoveItem = async (id) => {
    setBusyCartId(id);
    try {
      const data = await removeCartItem(id);
      setCartItems(data.cart || []);
      setCartSummary(data.summary || null);
      showToast(`Removed "${data.removed?.title || 'item'}" from cart`, 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setBusyCartId(null);
    }
  };

  // Clear entire cart (DELETE /cart/)
  const handleClearCart = async () => {
    setClearingCart(true);
    try {
      const data = await clearCart();
      setCartItems(data.cart || []);
      setCartSummary(data.summary || null);
      showToast('Cart cleared', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setClearingCart(false);
    }
  };

  // Demo checkout action
  const handleCheckout = async () => {
    const total = cartSummary?.grandTotal?.toFixed(2) || '0.00';
    setClearingCart(true);
    try {
      const data = await clearCart();
      setCartItems(data.cart || []);
      setCartSummary(data.summary || null);
      setIsCartOpen(false);
      showToast(`Order placed! Total charged: $${total}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setClearingCart(false);
    }
  };

  // Build quick lookup map { productId: quantityInCart }
  const cartMap = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  // Unique categories for client-side refinement pills
  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category))).filter(Boolean);
    return ['all', ...unique];
  }, [products]);

  // Filtered and sorted products
  const visibleProducts = useMemo(() => {
    let list =
      selectedCategory === 'all'
        ? [...products]
        : products.filter((p) => p.category === selectedCategory);

    switch (sortBy) {
      case 'price-asc':
        list.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        list.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        break;
    }
    return list;
  }, [products, selectedCategory, sortBy]);

  const totalCartCount =
    cartSummary?.totalQuantity ??
    cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearch={handleSearch}
        onReset={handleReset}
        cartCount={totalCartCount}
        onOpenCart={handleOpenCart}
      />

      <main className="container main-content">
        <section className="catalog-header">
          <div>
            <h1 className="page-title">
              {searchQuery ? `Results for "${searchQuery}"` : 'Explore Products'}
            </h1>
            <p className="page-subtitle">
              {loading
                ? 'Fetching catalog from Express API...'
                : `${visibleProducts.length} product${visibleProducts.length === 1 ? '' : 's'} available`}
            </p>
          </div>

          <div className="sort-wrap">
            <label htmlFor="sort-select" className="sort-label">
              Sort by
            </label>
            <select
              id="sort-select"
              className="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </section>

        {!loading && categories.length > 2 && (
          <div className="category-bar" role="tablist" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`category-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === 'all' ? 'All' : cat.replace(/-/g, ' ')}
              </button>
            ))}
          </div>
        )}

        <ProductList
          products={visibleProducts}
          loading={loading}
          error={error}
          searchQuery={searchQuery}
          addingId={addingId}
          cartMap={cartMap}
          onSelectProduct={setSelectedProductId}
          onAddToCart={handleAddToCart}
          onRetry={() => loadProducts(searchQuery)}
          onClearSearch={() => handleSearch('')}
        />
      </main>

      <footer className="footer">
        <div className="container footer-inner">
          <span>ShopCart · React + Express Full-Stack App</span>
          <span>Powered via Express API proxy</span>
        </div>
      </footer>

      {selectedProductId && (
        <ProductModal
          productId={selectedProductId}
          onClose={() => setSelectedProductId(null)}
          onAddToCart={handleAddToCart}
        />
      )}

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        busyId={busyCartId}
        clearing={clearingCart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
