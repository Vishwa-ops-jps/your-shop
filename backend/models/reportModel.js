const { table } = require('../config/db');
function buildDailyRange(days) {
  const range = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    range.push(d.toISOString().slice(0, 10));
  }
  return range;
}

// Same idea for the last N calendar months, as 'YYYY-MM' strings.
function buildMonthlyRange(months) {
  const range = [];
  const today = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
    range.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return range;
}

// Fills in zero-revenue entries for any key in `range` missing from `rows`,
// so charts always render a fixed number of evenly-spaced bars.
function fillRange(range, rows, keyField) {
  const byKey = new Map(rows.map((r) => [String(r[keyField]), r]));
  return range.map((key) => {
    const row = byKey.get(key);
    return {
      [keyField]: key,
      revenue: row ? Number(row.revenue) : 0,
      orders: row ? Number(row.orders) : 0,
    };
  });
}

const load = (...names) => Promise.all(names.map((n) => table(n).all()));
const day = (d) => new Date(d).toISOString().slice(0, 10);
function group(rows, keyOf, add) {
  const map = new Map();
  rows.forEach((r) => { const k = keyOf(r); const g = map.get(k) || { key: k, revenue: 0, orders: 0, units: 0, count: 0, total: 0 }; add(g, r); map.set(k, g); });
  return [...map.values()];
}
const sales = (g, o) => { g.revenue += o.total; g.orders += 1; };
function byCategory(orders, products) {
  const cat = new Map(products.map((p) => [p.id, p.category]));
  return group(orders.flatMap((o) => o.items), (i) => cat.get(i.productId) || 'Uncategorised', (g, i) => { g.revenue += i.subtotal; g.units += i.quantity; })
    .sort((a, b) => b.revenue - a.revenue).map((g) => ({ category: g.key, revenue: g.revenue, units: g.units }));
}
async function getDashboardSummary() {
  const [products, orders, customers, categories, coupons, reviews] = await load('products', 'orders', 'customers', 'categories', 'coupons', 'reviews');
  const avg = (k) => (products.length ? products.reduce((s, p) => s + p[k], 0) / products.length : 0);
  const withStatus = (s) => orders.filter((o) => o.orderStatus === s).length;
  const newest = [...orders].sort((a, b) => b.id - a.id);
  return {
    totalProducts: products.length,
    inStock: products.filter((p) => p.inStock).length,
    outOfStock: products.filter((p) => !p.inStock).length,
    lowStock: products.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold).length,
    avgRating: avg('rating'), avgPrice: avg('price'),
    totalOrders: orders.length, totalRevenue: orders.reduce((s, o) => s + o.total, 0),
    pendingOrders: withStatus('pending'), deliveredOrders: withStatus('delivered'), cancelledOrders: withStatus('cancelled'),
    totalCustomers: customers.length, totalCategories: categories.length,
    activeCoupons: coupons.filter((c) => c.status === 'active').length,
    pendingReviews: reviews.filter((r) => r.status === 'pending').length,
    recentOrders: newest.slice(0, 6),
    topProducts: group(orders.flatMap((o) => o.items), (i) => i.productName, (g, i) => { g.units += i.quantity; g.revenue += i.subtotal; })
      .sort((a, b) => b.units - a.units).slice(0, 5).map((g) => ({ name: g.key, unitsSold: g.units, revenue: g.revenue })),
    revenueTrend: fillRange(buildDailyRange(7), group(orders, (o) => day(o.createdAt), sales).map((g) => ({ ...g, date: g.key })), 'date'),
    categoryBreakdown: byCategory(orders, products).slice(0, 8),
    monthlyRevenue: fillRange(buildMonthlyRange(6), group(orders, (o) => day(o.createdAt).slice(0, 7), sales).map((g) => ({ ...g, month: g.key })), 'month'),
  };
}
async function getSalesReport({ days = 30 } = {}) {
  const [products, orders, payments] = await load('products', 'orders', 'payments');
  const since = day(Date.now() - Number(days) * 86400000);
  return {
    salesByDay: group(orders.filter((o) => day(o.createdAt) >= since), (o) => day(o.createdAt), sales)
      .sort((a, b) => a.key.localeCompare(b.key)).map((g) => ({ date: g.key, revenue: g.revenue, orders: g.orders })),
    salesByCategory: byCategory(orders, products),
    statusBreakdown: group(orders, (o) => o.orderStatus, (g) => { g.count += 1; }).map((g) => ({ status: g.key, count: g.count })),
    paymentBreakdown: group(payments, (p) => p.method, (g, p) => { g.count += 1; g.total += p.amount; }).map((g) => ({ method: g.key, count: g.count, total: g.total })),
  };
}
module.exports = { getDashboardSummary, getSalesReport };
