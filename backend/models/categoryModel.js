const { table } = require('../config/db');
const slugify = (t) => String(t || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const db = table('categories');
const shape = (d) => ({ name: d.name, slug: slugify(d.slug || d.name), description: d.description || null, image: d.image || null, status: d.status || 'active', sortOrder: Number(d.sortOrder || 0) });
async function findAll(q = {}) {
  const filter = {};
  if (q.status) filter.status = String(q.status);
  return db.all(filter, { sortOrder: 1, name: 1 });
}
const findById = (id) => db.byId(id);
const create = (d) => db.insert(shape(d));
const update = (id, d) => db.update(id, shape(d));
const remove = (id) => db.remove(id);
module.exports = { findAll, findById, create, update, remove, slugify };
