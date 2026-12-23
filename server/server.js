const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMYJSON_BASE = 'https://dummyjson.com';

// Tax & shipping configuration used in GET /cart/summary
const TAX_RATE = 0.08; // 8% tax
const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_FEE = 9.99;

// Middleware
app.use(cors());
app.use(express.json());

// In-memory shopping cart store
// Each item: { id, title, price, discountPercentage, thumbnail, brand, category, stock, quantity }
let cart = [];

// Helper to round currency values to 2 decimal places
const roundCurrency = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

// Helper to fetch data from DummyJSON (backend-only source of truth)
async function fetchFromDummyJSON(endpoint) {
  const response = await fetch(`${DUMMYJSON_BASE}${endpoint}`);
  if (!response.ok) {
    const error = new Error(`DummyJSON responded with status ${response.status}`);
    error.status = response.status === 404 ? 404 : 502;
    throw error;
  }
  return response.json();
}

// Helper to calculate cart summary
function calculateSummary(items) {
  const totalItems = items.length;
  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = roundCurrency(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  const discountTotal = roundCurrency(
    items.reduce((sum, item) => {
      const rate = (item.discountPercentage || 0) / 100;
      return sum + item.price * rate * item.quantity;
    }, 0)
  );

  const discountedSubtotal = roundCurrency(Math.max(0, subtotal - discountTotal));
  const tax = roundCurrency(discountedSubtotal * TAX_RATE);
  const shipping =
    items.length === 0
      ? 0
      : discountedSubtotal >= FREE_SHIPPING_THRESHOLD
        ? 0
        : FLAT_SHIPPING_FEE;
  const grandTotal = roundCurrency(discountedSubtotal + tax + shipping);

  return {
    totalItems,
    totalQuantity,
    subtotal,
    discountTotal,
    discountedSubtotal,
    taxRate: TAX_RATE,
    tax,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    grandTotal,
  };
}

// Health / API index route
app.get('/', (req, res) => {
  res.json({
    message: 'Shopping Cart Express API is running',
    endpoints: [
      'GET    /products',
      'GET    /products/search?q=phone',
      'GET    /products/:id',
      'POST   /cart',
      'GET    /cart',
      'PUT    /cart/:id',
      'DELETE /cart/:id',
      'DELETE /cart/',
      'GET    /cart/summary',
    ],
  });
});

// ============================================================
// PRODUCT ROUTES (Proxy to https://dummyjson.com/products)
// ============================================================

// 1. GET /products - Get all products
app.get('/products', async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 30;
    const skip = Number(req.query.skip) || 0;
    const data = await fetchFromDummyJSON(`/products?limit=${limit}&skip=${skip}`);
    res.json(data);
  } catch (err) {
    console.error('Error fetching products:', err.message);
    res.status(err.status || 502).json({ error: 'Failed to fetch products from source.' });
  }
});

// 2. GET /products/search?q=phone - Search products
// IMPORTANT: Must be defined BEFORE /products/:id so "search" is not matched as an :id
app.get('/products/search', async (req, res) => {
  try {
    const query = (req.query.q || '').trim();
    if (!query) {
      const data = await fetchFromDummyJSON('/products?limit=30');
      return res.json(data);
    }
    const data = await fetchFromDummyJSON(`/products/search?q=${encodeURIComponent(query)}`);
    res.json(data);
  } catch (err) {
    console.error('Error searching products:', err.message);
    res.status(err.status || 502).json({ error: 'Failed to search products.' });
  }
});

// 3. GET /products/:id - Get product by ID
app.get('/products/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product ID. Must be a positive integer.' });
  }

  try {
    const product = await fetchFromDummyJSON(`/products/${id}`);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${id} not found.` });
    }
    console.error(`Error fetching product ${id}:`, err.message);
    res.status(err.status || 502).json({ error: 'Failed to fetch product details.' });
  }
});

// ============================================================
// CART ROUTES (In-memory store on Express server)
// ============================================================

// 4. POST /cart - Add item to cart
app.post('/cart', async (req, res) => {
  const productId = Number(req.body?.productId ?? req.body?.id);
  const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'A valid positive integer productId is required.' });
  }
  if (!Number.isInteger(quantity) || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer.' });
  }

  try {
    const existingItem = cart.find((item) => item.id === productId);

    if (existingItem) {
      const nextQuantity = existingItem.quantity + quantity;
      if (existingItem.stock && nextQuantity > existingItem.stock) {
        return res.status(400).json({
          error: `Only ${existingItem.stock} units of "${existingItem.title}" are in stock.`,
        });
      }
      existingItem.quantity = nextQuantity;

      return res.status(200).json({
        message: 'Cart item quantity updated.',
        item: existingItem,
        cart,
        summary: calculateSummary(cart),
      });
    }

    // Fetch authoritative product details from DummyJSON on the server
    const product = await fetchFromDummyJSON(`/products/${productId}`);
    if (product.stock !== undefined && quantity > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} units of "${product.title}" are in stock.`,
      });
    }

    const newItem = {
      id: product.id,
      title: product.title,
      price: product.price,
      discountPercentage: product.discountPercentage || 0,
      thumbnail: product.thumbnail,
      brand: product.brand || '',
      category: product.category || '',
      stock: product.stock ?? 99,
      quantity,
    };

    cart.push(newItem);

    res.status(201).json({
      message: 'Item added to cart.',
      item: newItem,
      cart,
      summary: calculateSummary(cart),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: `Product with ID ${productId} not found.` });
    }
    console.error('Error adding item to cart:', err.message);
    res.status(502).json({ error: 'Failed to add item to cart.' });
  }
});

// 5. GET /cart/summary - Get cart summary
// Defined BEFORE /cart/:id for clean route precedence
app.get('/cart/summary', (req, res) => {
  res.json(calculateSummary(cart));
});

// 6. GET /cart - Show all items in cart
app.get('/cart', (req, res) => {
  res.json({
    items: cart,
    itemCount: cart.reduce((sum, item) => sum + item.quantity, 0),
  });
});

// 7. PUT /cart/:id - Update item quantity
app.put('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID.' });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: 'Quantity must be a non-negative integer.' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${id} is not in the cart.` });
  }

  if (quantity === 0) {
    const [removed] = cart.splice(index, 1);
    return res.json({
      message: 'Item removed from cart.',
      removed,
      cart,
      summary: calculateSummary(cart),
    });
  }

  if (cart[index].stock && quantity > cart[index].stock) {
    return res.status(400).json({
      error: `Only ${cart[index].stock} units of "${cart[index].title}" are in stock.`,
    });
  }

  cart[index].quantity = quantity;

  res.json({
    message: 'Cart item quantity updated.',
    item: cart[index],
    cart,
    summary: calculateSummary(cart),
  });
});

// 8. DELETE /cart/:id - Delete a single item from cart
app.delete('/cart/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid cart item ID.' });
  }

  const index = cart.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ error: `Item with ID ${id} is not in the cart.` });
  }

  const [removed] = cart.splice(index, 1);

  res.json({
    message: 'Item removed from cart.',
    removed,
    cart,
    summary: calculateSummary(cart),
  });
});

// 9. DELETE /cart/ - Delete entire cart (matches both /cart and /cart/)
app.delete('/cart', (req, res) => {
  cart = [];
  res.json({
    message: 'Cart cleared.',
    cart,
    summary: calculateSummary(cart),
  });
});

// 404 fallback for unknown routes
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.originalUrl} not found.` });
});

// Global error handler
app.use((err, req, res, _next) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Internal server error.' });
});

app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`);
});
