// In-memory shopping cart store.
// In a production app, replace this module with a database (e.g., PostgreSQL, MongoDB).

let cartItems = [];

const TAX_RATE = 0.08; // 8% sales tax
const FREE_SHIPPING_THRESHOLD = 100;
const FLAT_SHIPPING_FEE = 9.99;

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function getItems() {
  return cartItems.map((item) => ({ ...item }));
}

function findItemById(productId) {
  return cartItems.find((item) => item.id === productId);
}

function addOrIncrementItem(product, quantity) {
  const existing = findItemById(product.id);
  const maxStock = typeof product.stock === 'number' && product.stock > 0 ? product.stock : 99;

  if (existing) {
    const newQty = Math.min(existing.quantity + quantity, maxStock);
    const hitLimit = existing.quantity + quantity > maxStock;
    existing.quantity = newQty;
    existing.stock = maxStock;
    return { item: { ...existing }, updated: true, hitLimit };
  }

  const clampedQty = Math.min(quantity, maxStock);
  const newItem = {
    id: product.id,
    title: product.title,
    price: product.price,
    discountPercentage: product.discountPercentage || 0,
    thumbnail: product.thumbnail,
    brand: product.brand || '',
    category: product.category || '',
    stock: maxStock,
    quantity: clampedQty,
  };
  cartItems.push(newItem);
  return { item: { ...newItem }, updated: false, hitLimit: quantity > maxStock };
}

function updateItemQuantity(productId, quantity) {
  const index = cartItems.findIndex((item) => item.id === productId);
  if (index === -1) {
    return null;
  }

  if (quantity === 0) {
    const [removed] = cartItems.splice(index, 1);
    return { item: removed, removed: true, hitLimit: false };
  }

  const item = cartItems[index];
  const maxStock = typeof item.stock === 'number' && item.stock > 0 ? item.stock : 99;
  const clampedQty = Math.min(quantity, maxStock);
  item.quantity = clampedQty;

  return { item: { ...item }, removed: false, hitLimit: quantity > maxStock };
}

function removeItem(productId) {
  const index = cartItems.findIndex((item) => item.id === productId);
  if (index === -1) {
    return null;
  }
  const [removed] = cartItems.splice(index, 1);
  return removed;
}

function clearCart() {
  cartItems = [];
}

function getSummary() {
  const itemCount = cartItems.length;
  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = roundMoney(
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );

  const discount = roundMoney(
    cartItems.reduce((sum, item) => {
      const pct = Number(item.discountPercentage) || 0;
      const itemTotal = item.price * item.quantity;
      return sum + itemTotal * (pct / 100);
    }, 0)
  );

  const taxableAmount = roundMoney(Math.max(0, subtotal - discount));
  const tax = roundMoney(taxableAmount * TAX_RATE);

  const shipping =
    itemCount === 0 || taxableAmount >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;

  const amountForFreeShipping =
    itemCount === 0 ? FREE_SHIPPING_THRESHOLD : roundMoney(Math.max(0, FREE_SHIPPING_THRESHOLD - taxableAmount));

  const total = roundMoney(taxableAmount + tax + shipping);

  return {
    itemCount,
    totalQuantity,
    subtotal,
    discount,
    taxableAmount,
    taxRate: TAX_RATE,
    tax,
    shipping,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
    amountForFreeShipping,
    total,
  };
}

module.exports = {
  getItems,
  findItemById,
  addOrIncrementItem,
  updateItemQuantity,
  removeItem,
  clearCart,
  getSummary,
};
