const model = require('../models/reviewModel');
const { buildCrudController } = require('../utils/crudController');

const base = buildCrudController(model, 'Review', { listFilters: ['status'] });

async function updateStatus(req, res) {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const row = await model.updateStatus(req.params.id, status);
    if (!row) return res.status(404).json({ message: 'Review not found' });
    res.json(row);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to update review status' });
  }
}

// Public: approved reviews for one product (visible to every customer).
async function listForProduct(req, res) {
  try {
    res.json(await model.findPublicByProduct(req.params.productId));
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to load reviews' });
  }
}

// Public: submit a review. Goes live immediately so other customers see it;
// admin can still reject/delete it from the Reviews page. Status is forced
// server-side so a caller can't choose their own.
async function submit(req, res) {
  try {
    const b = req.body || {};
    const rating = Number(b.rating);
    if (!b.productId) return res.status(400).json({ message: 'Product is required' });
    if (!String(b.customerName || '').trim() || !String(b.comment || '').trim()) {
      return res.status(400).json({ message: 'Name and review are required' });
    }
    if (!(rating >= 1 && rating <= 5)) return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    const row = await model.create({
      productId: b.productId,
      productName: b.productName,
      customerName: String(b.customerName).trim().slice(0, 150),
      email: b.email,
      rating,
      comment: String(b.comment).trim().slice(0, 2000),
      status: 'approved',
    });
    res.status(201).json({ id: row.id, customerName: row.customerName, rating: row.rating, comment: row.comment, createdAt: row.createdAt });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to submit review' });
  }
}

module.exports = { ...base, updateStatus, listForProduct, submit };
