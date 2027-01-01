const { table } = require('../config/db');
const db = table('reviews');
const shape = (d) => ({ productId: Number(d.productId) || null, productName: d.productName || null, customerName: d.customerName, email: d.email || null, rating: Number(d.rating || 5), comment: d.comment || null, status: d.status || 'pending' });
module.exports = {
  findAll: ({ status } = {}) => db.all(status ? { status: String(status) } : {}),
  findPublicByProduct: async (productId) => (await db.all({ productId: Number(productId), status: 'approved' })).map(({ email, ...r }) => r),
  findById: (id) => db.byId(id),
  create: (d) => db.insert(shape(d)),
  update: (id, d) => db.update(id, shape(d)),
  updateStatus: (id, status) => db.update(id, { status }),
  remove: (id) => db.remove(id),
};
