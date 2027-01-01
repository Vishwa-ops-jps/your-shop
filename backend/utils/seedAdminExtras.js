const { table } = require('../config/db');
const categoryModel = require('../models/categoryModel');
const bannerModel = require('../models/bannerModel');
const couponModel = require('../models/couponModel');
// Seeds a small starter set of admin data (categories, banners, and coupons)
// so the new admin modules aren't empty on first run. Safe to run every boot.
async function seedAdminExtras() {
  const clothingCategories = ['Men', 'Women', 'Kids'];

  for (const product of await table('products').all()) {
    if (!clothingCategories.some((name) => name.toLowerCase() === String(product.category || '').trim().toLowerCase())) {
      await table('products').remove(product.id);
    }
  }

  for (const category of await table('categories').all()) {
    const name = String(category.name || category.category || '').trim();
    if (!clothingCategories.some((allowed) => allowed.toLowerCase() === name.toLowerCase())) {
      await table('categories').remove(category.id);
    }
  }

  for (const gift of await table('gifts').all()) {
    await table('gifts').remove(gift.id);
  }

  const categoryCount = await table('categories').count();
  if (Number(categoryCount) === 0) {
    const rows = [...new Set((await table('products').all()).map((p) => p.category))].map((category) => ({ category }));
    let i = 0;
    for (const row of rows) {
      await categoryModel.create({ name: row.category, sortOrder: i++, status: 'active' });
    }
  }

  const bannerCount = await table('banners').count();
  if (Number(bannerCount) === 0) {
    await bannerModel.create({
      title: 'Festive sale', subtitle: 'New arrivals',
      image: '', link: '/shop', position: 'home_hero', status: 'active', sortOrder: 0,
    });
  }

  const couponCount = await table('coupons').count();
  if (Number(couponCount) === 0) {
    await couponModel.create({
      code: 'WELCOME10', type: 'percentage', value: 10, minOrderAmount: 999,
      maxDiscount: 500, usageLimit: null, status: 'active',
    });
  }
}

module.exports = { seedAdminExtras };
