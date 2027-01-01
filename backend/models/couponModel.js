const { table } = require('../config/db');
const db = table('coupons');
const num = (v) => (v === '' || v == null ? null : Number(v));
const shape = (d) => ({ code: String(d.code || '').toUpperCase(), type: d.type || 'percentage', value: Number(d.value || 0), minOrderAmount: Number(d.minOrderAmount || 0), maxDiscount: num(d.maxDiscount), usageLimit: num(d.usageLimit), status: d.status || 'active', expiresAt: d.expiresAt || null });
module.exports = {
  findAll: () => db.all(),
  findById: (id) => db.byId(id),
  findByCode: (code) => db.one({ code: String(code || '').toUpperCase() }),
  create: (d) => db.insert({ ...shape(d), usedCount: 0 }),
  update: (id, d) => db.update(id, shape(d)),
  remove: (id) => db.remove(id),
  incrementUsage: (id) => db.update(id, {}, { usedCount: 1 }),
};
