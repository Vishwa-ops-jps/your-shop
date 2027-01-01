const { table } = require('../config/db');
const db = table('payments');
const orders = table('orders');
const findById = (id) => db.byId(id);
const findByOrderId = (orderId) => db.one({ orderId: Number(orderId) });
async function change(payment, set) {
  if (!payment) return null;
  const saved = await db.update(payment.id, set);
  if (set.status) await orders.update(saved.orderId, { paymentStatus: set.status });
  return saved;
}
module.exports = {
  findById,
  findByOrderId,
  findAll: ({ status } = {}) => db.all(status ? { status: String(status) } : {}),
  findByGatewayOrderId: (g) => db.one({ gatewayOrderId: String(g) }),
  create: (d) => db.insert({ orderId: d.orderId, orderNumber: d.orderNumber, customerName: d.customerName || null, amount: Number(d.amount || 0), method: d.method || 'COD', status: d.status || 'pending', transactionId: d.transactionId || null }),
  updateStatus: async (id, status, transactionId) => change(await findById(id), { status, ...(transactionId ? { transactionId } : {}) }),
  setGatewayOrderId: async (orderId, gatewayOrderId) => change(await findByOrderId(orderId), { gatewayOrderId }),
  markPaid: async (orderId, { transactionId, method } = {}) => change(await findByOrderId(orderId), { status: 'paid', ...(transactionId ? { transactionId } : {}), ...(method ? { method } : {}) }),
  markFailed: async (orderId) => change(await findByOrderId(orderId), { status: 'failed' }),
  recordReference: async (orderId, transactionId, proofImage) => change(await findByOrderId(orderId), { transactionId, ...(proofImage ? { proofImage } : {}) }),
};
