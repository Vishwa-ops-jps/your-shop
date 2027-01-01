const { table } = require('../config/db');
const db = table('banners');
const shape = (d) => ({ title: d.title, subtitle: d.subtitle || null, image: d.image || null, link: d.link || null, position: d.position || 'home_hero', status: d.status || 'active', sortOrder: Number(d.sortOrder || 0) });
async function findAll(q = {}) {
  const filter = {};
  if (q.status) filter.status = String(q.status);
  if (q.position) filter.position = String(q.position);
  return db.all(filter, { sortOrder: 1, id: -1 });
}
const findById = (id) => db.byId(id);
const create = (d) => db.insert(shape(d));
const update = (id, d) => db.update(id, shape(d));
const remove = (id) => db.remove(id);
module.exports = { findAll, findById, create, update, remove };
