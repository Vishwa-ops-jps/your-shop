const express = require('express');
const controller = require('../controllers/reviewController');
const { requireAdmin } = require('../middleware/auth');
const router = express.Router();
router.get('/product/:productId', controller.listForProduct); // public, no emails
router.get('/', requireAdmin, controller.list);               // admin moderation list
router.post('/', controller.submit);                          // public submit
router.put('/:id/status', requireAdmin, controller.updateStatus);
router.put('/:id', requireAdmin, controller.update);
router.delete('/:id', requireAdmin, controller.remove);
module.exports = router;
