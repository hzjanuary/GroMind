const MAX_ORDER_LINES = 200;

function normalizeOrderItems(items) {
  if (!Array.isArray(items) || items.length === 0 || items.length > MAX_ORDER_LINES) {
    return null;
  }
  const quantities = new Map();
  for (const item of items) {
    const productId = typeof item?.productId === 'string' ? item.productId.toLowerCase() : '';
    const quantity = item?.quantity;
    if (!/^[0-9a-f]{24}$/.test(productId) || !Number.isSafeInteger(quantity) || quantity < 1) {
      return null;
    }
    const total = (quantities.get(productId) || 0) + quantity;
    if (!Number.isSafeInteger(total)) return null;
    quantities.set(productId, total);
  }
  return quantities;
}

function quoteOrder(quantities, products, now = Date.now()) {
  const productsById = new Map(products.map((product) => [String(product._id), product]));
  let totalAmount = 0;
  const items = [];
  for (const [productId, quantity] of quantities) {
    const product = productsById.get(productId);
    if (!product || !product.name || !Number.isFinite(product.price) || product.price < 0) return null;
    const discountEnd = product.discountEndTime == null ? Infinity : +new Date(product.discountEndTime);
    const discount = Number(product.discountPercent) || 0;
    const pct = product.isFeatured && discountEnd > now ? Math.max(0, Math.min(100, discount)) : 0;
    const price = Math.round(product.price * (1 - pct / 100));
    totalAmount += price * quantity;
    if (!Number.isSafeInteger(totalAmount)) return null;
    items.push({ productId, name: product.name, price, quantity });
  }
  return { items, totalAmount };
}

module.exports = { normalizeOrderItems, quoteOrder };
