const dns = require('dns');
const mongoose = require('mongoose');
require('dotenv').config();

async function initializeDatabase() {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/clothing_store';
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
  await mongoose.connect(uri);
  const db = mongoose.connection.db;
  for (const [name, key] of [['admins', 'email'], ['coupons', 'code'], ['orders', 'orderNumber'], ['categories', 'slug']]) {
    await db.collection(name).createIndex({ [key]: 1 }, { unique: true });
  }
}

const clean = (doc) => { if (!doc) return null; const { _id, ...rest } = doc; return rest; };

// Keeps numeric ids, so the screens and API routes work unchanged.
function table(name) {
  const c = () => mongoose.connection.db.collection(name);
  const one = async (filter, sort = { id: -1 }) => clean(await c().findOne(filter, { sort }));
  return {
    one,
    byId: (id) => one({ id: Number(id) }),
    all: async (filter = {}, sort = { id: -1 }) => (await c().find(filter).sort(sort).toArray()).map(clean),
    async insert(data) {
      const counter = await mongoose.connection.db.collection('counters')
        .findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: 'after' });
      const doc = { ...data, id: counter.seq, createdAt: new Date(), updatedAt: new Date() };
      await c().insertOne({ ...doc });
      return doc;
    },
    async patch(filter, set = {}, inc) {
      return clean(await c().findOneAndUpdate(filter, { $set: { ...set, updatedAt: new Date() }, ...(inc ? { $inc: inc } : {}) }, { returnDocument: 'after' }));
    },
    update(id, set, inc) { return this.patch({ id: Number(id) }, set, inc); },
    remove: async (id) => (await c().deleteOne({ id: Number(id) })).deletedCount > 0,
    count: (filter = {}) => c().countDocuments(filter),
  };
}

const like = (text, keys) => {
  const rx = new RegExp(String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  return { $or: keys.map((k) => ({ [k]: rx })) };
};

module.exports = { initializeDatabase, table, like };
