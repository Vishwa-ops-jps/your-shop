const { table, like } = require('../config/db');
const db = table('products');
function shape(p) {
  const colors = Array.isArray(p.colors) ? p.colors.filter(Boolean) : (p.color ? [p.color] : []);
  return {
    name: p.name, category: p.category, price: Number(p.price),
    originalPrice: p.originalPrice === '' || p.originalPrice == null ? null : Number(p.originalPrice),
    discount: Number(p.discount || 0), rating: Number(p.rating || 0), material: p.material || null,
    color: colors[0] || null, colors, inStock: Boolean(p.inStock), description: p.description || null,
    image: p.image || null, images: Array.isArray(p.images) ? p.images.filter(Boolean) : [],
    sku: p.sku || null, stockQuantity: Number(p.stockQuantity || 0), lowStockThreshold: Number(p.lowStockThreshold || 5),
  };
}
async function findAll({ category, search } = {}) {
  const filter = search ? like(search, ['name', 'category', 'description', 'material']) : {};
  const clothingCategories = ['Men', 'Kids'];
  if (category && category !== 'all') {
    if (!clothingCategories.some((name) => name.toLowerCase() === String(category).trim().toLowerCase())) {
      return [];
    }
    filter.category = new RegExp(`^${String(category).replace(/[^\w ]/g, '')}$`, 'i');
  } else {
    filter.category = { $in: clothingCategories.map((name) => new RegExp(`^${name}$`, 'i')) };
  }
  return db.all(filter, { id: 1 });
}
module.exports = {
  findAll,
  findById: (id) => db.byId(id),
  create: (p) => db.insert(shape(p)),
  update: (id, p) => db.update(id, shape(p)),
  remove: (id) => db.remove(id),
  adjustStock: (id, qty, threshold) => db.update(id, { stockQuantity: Number(qty || 0), inStock: Number(qty) > 0, ...(threshold != null ? { lowStockThreshold: Number(threshold) } : {}) }),
};
