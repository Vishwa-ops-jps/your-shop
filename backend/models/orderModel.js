const { table, like } = require('../config/db');
const customerModel = require('./customerModel');
const paymentModel = require('./paymentModel');
const db = table('orders');
const products = table('products');
function generateOrderNumber() {
  const year = new Date().getFullYear();
  const rand = Math.floor(Math.random() * 90000 + 10000);
  return `ST-${year}-${rand}`;
}

async function findAll({ status, search } = {}) {
  const filter = search ? like(search, ['orderNumber', 'customerName', 'email']) : {};
  if (status) filter.orderStatus = String(status);
  return db.all(filter);
}
const findById = (id) => db.byId(id);
const findByOrderNumber = (n) => db.one({ orderNumber: String(n) });

async function create(data) {
  const items = (Array.isArray(data.items) ? data.items : []).map((it) => ({
    productId: Number(it.productId || it.id) || null, productName: it.name || it.productName, image: it.image || null,
    price: Number(it.price || 0), quantity: Number(it.quantity || 1), subtotal: Number(it.price || 0) * Number(it.quantity || 1),
  }));
  const subtotal = items.reduce((sum, it) => sum + it.subtotal, 0);
  const discount = Number(data.discount || 0);
  const shippingFee = Number(data.shippingFee || 0);
  const total = data.total != null ? Number(data.total) : Math.max(0, subtotal - discount + shippingFee);
  const info = { name: data.customerName, email: data.email, phone: data.phone, address: data.address, city: data.city, state: data.state, pincode: data.pincode, orderTotal: total };
  const customer = data.customerId
    ? await customerModel.attachOrderToCustomer(data.customerId, { ...info, email: null })
    : await customerModel.upsertFromOrder(info);
  const order = await db.insert({
    orderNumber: data.orderNumber || generateOrderNumber(), customerId: customer ? customer.id : null,
    customerName: data.customerName, email: data.email || null, phone: data.phone || null, address: data.address || null,
    city: data.city || null, state: data.state || null, pincode: data.pincode || null,
    subtotal, discount, shippingFee, total, couponCode: data.couponCode || null,
    paymentMethod: data.paymentMethod || 'COD', paymentStatus: data.paymentStatus || 'pending', orderStatus: data.orderStatus || 'pending', items,
  });
  await paymentModel.create({ orderId: order.id, orderNumber: order.orderNumber, customerName: data.customerName, amount: total, method: order.paymentMethod, status: order.paymentStatus });
  return order;
}

async function updateStatus(id, { orderStatus, paymentStatus }) {
  const order = await db.update(id, { ...(orderStatus ? { orderStatus } : {}), ...(paymentStatus ? { paymentStatus } : {}) });
  const payment = paymentStatus && await paymentModel.findByOrderId(id);
  if (payment) await paymentModel.updateStatus(payment.id, paymentStatus);
  return order;
}

async function findByCustomerId(customerId, { months } = {}) {
  const filter = { customerId: Number(customerId) };
  if (months) filter.createdAt = { $gte: new Date(new Date().setMonth(new Date().getMonth() - Number(months))) };
  return db.all(filter);
}

async function cancelByCustomer(orderId, customerId, reason) {
  const mine = { id: Number(orderId), customerId: Number(customerId) };
  const found = await db.one(mine);
  if (!found) return { error: 'NOT_FOUND' };
  const order = await db.patch({ ...mine, orderStatus: { $in: ['pending', 'processing'] } },
    { orderStatus: 'cancelled', cancelReason: String(reason || '').slice(0, 255) || null, cancelledAt: new Date() });
  if (!order) return { error: 'NOT_CANCELLABLE', status: found.orderStatus };
  for (const it of order.items) {
    if (it.productId) await products.update(it.productId, { inStock: true }, { stockQuantity: it.quantity });
  }
  return { order };
}

module.exports = { cancelByCustomer, findAll, findById, findByOrderNumber, findByCustomerId, create, updateStatus, remove: (id) => db.remove(id), generateOrderNumber };
