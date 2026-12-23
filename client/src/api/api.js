// All requests go EXCLUSIVELY to our Express backend.
// React never calls https://dummyjson.com directly.
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new Error(data?.error || `Request failed with status ${response.status}`);
  }

  return data;
}

// ---------- Product Endpoints ----------

// GET /products
export function fetchProducts(limit = 30, skip = 0) {
  return request(`/products?limit=${limit}&skip=${skip}`);
}

// GET /products/search?q=phone
export function searchProducts(query) {
  return request(`/products/search?q=${encodeURIComponent(query)}`);
}

// GET /products/:id
export function fetchProductById(id) {
  return request(`/products/${id}`);
}

// ---------- Cart Endpoints ----------

// GET /cart
export function fetchCart() {
  return request('/cart');
}

// POST /cart
export function addToCart(productId, quantity = 1) {
  return request('/cart', {
    method: 'POST',
    body: JSON.stringify({ productId, quantity }),
  });
}

// PUT /cart/:id
export function updateCartQuantity(id, quantity) {
  return request(`/cart/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ quantity }),
  });
}

// DELETE /cart/:id
export function removeCartItem(id) {
  return request(`/cart/${id}`, {
    method: 'DELETE',
  });
}

// DELETE /cart/
export function clearCart() {
  return request('/cart/', {
    method: 'DELETE',
  });
}

// GET /cart/summary
export function fetchCartSummary() {
  return request('/cart/summary');
}
