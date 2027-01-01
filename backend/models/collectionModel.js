const { table } = require('../config/db');
const { slugify } = require('./categoryModel');
const db = table('collections');
const shape = (d) => ({ name: d.name, slug: slugify(d.slug || d.name), description: d.description || null, image: d.image || null, productIds: d.productIds || [], status: d.status || 'active' });
async function findAll(q = {}) {
  const filter = {};
  if (q.status) filter.status = String(q.status);
  return db.all(filter, { id: -1 });
}
const findById = (id) => db.byId(id);
const create = (d) => db.insert(shape(d));
const update = (id, d) => db.update(id, shape(d));
const remove = (id) => db.remove(id);
module.exports = { findAll, findById, create, update, remove };
