const { table, like } = require('../config/db');
const db = table('customers');
const KEYS = ['name', 'email', 'phone', 'address', 'city', 'state', 'pincode'];
const pick = (d) => Object.fromEntries(KEYS.map((k) => [k, d[k] || null]));
const given = (d) => Object.fromEntries(KEYS.filter((k) => d[k]).map((k) => [k, d[k]]));
const pub = (c) => { if (!c) return null; const { passwordHash, otpHash, otpExpires, otpAttempts, otpSentAt, ...rest } = c; return rest; };
const blank = { totalOrders: 0, totalSpent: 0, status: 'active' };
const noOtp = { otpHash: null, otpExpires: null, otpAttempts: 0, otpSentAt: null };
const findById = async (id) => pub(await db.byId(id));
const bump = async (id, d) => pub(await db.update(id, given(d), { totalOrders: 1, totalSpent: Number(d.orderTotal || 0) }));
const findByPhone = async (phone) => {
  const c = await db.one({ phone: String(phone) });
  return c && { ...pub(c), passwordHash: c.passwordHash };
};
module.exports = {
  findById,
  findByPhone,
  findAll: async ({ search } = {}) => (await db.all(search ? like(search, ['name', 'email', 'phone']) : {})).map(pub),
  findByEmail: async (email) => pub(await db.one({ email: String(email) })),
  create: async (d) => pub(await db.insert({ ...blank, ...pick(d), status: d.status || 'active' })),
  update: async (id, d) => pub(await db.update(id, { ...pick(d), status: d.status || 'active' })),
  remove: (id) => db.remove(id),
  async upsertFromOrder(d) {
    if (!d.email) return null;
    const existing = await db.one({ email: String(d.email) });
    const id = existing ? existing.id : (await db.insert({ ...blank, ...pick(d) })).id;
    return bump(id, d);
  },
  attachOrderToCustomer: bump,
  async findOrCreateForSignup(d) {
    const existing = await findByPhone(d.phone);
    if (existing && existing.passwordHash) return { conflict: true, customer: null };
    const extra = { passwordHash: d.passwordHash };
    const saved = existing
      ? await db.update(existing.id, { ...given(d), ...extra })
      : await db.insert({ ...blank, ...pick(d), email: `${d.phone}@customer.yourstore.local`, ...extra });
    return { conflict: false, customer: pub(saved) };
  },
  findResetState: (phone) => db.one({ phone: String(phone) }),
  saveResetOtp: (id, otpHash, minutes) => db.update(id, { otpHash, otpExpires: new Date(Date.now() + minutes * 60000), otpAttempts: 0, otpSentAt: new Date() }),
  bumpResetAttempts: (id) => db.update(id, {}, { otpAttempts: 1 }),
  clearResetOtp: (id) => db.update(id, noOtp),
  setPasswordAndClearOtp: (id, passwordHash) => db.update(id, { passwordHash, ...noOtp }),
  isResetOtpValidNow: async (id) => { const c = await db.byId(id); return Boolean(c && c.otpExpires > new Date()); },
  secondsSinceOtpSent: async (id) => { const c = await db.byId(id); return c && c.otpSentAt ? Math.floor((Date.now() - c.otpSentAt) / 1000) : null; },
};
