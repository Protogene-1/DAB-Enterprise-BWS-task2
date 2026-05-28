const express = require('express');
const { body, validationResult } = require('express-validator');
const { getPool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// last form: allow CRUD
router.get('/', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT ss.product_name,
              ss.available_quantity,
              ss.sold_quantity,
              ss.remaining_quantity,
              ss.updated_at
         FROM stock_status ss
         ORDER BY ss.product_name`
    );
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to retrieve stock' });
  }
});

router.put(
  '/:productName',
  requireAuth,
  [
    body('availableQuantity').isInt({ min: 0 }),
    body('soldQuantity').isInt({ min: 0 }),
    body('remainingQuantity').isInt(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }

    const { productName } = req.params;
    const { availableQuantity, soldQuantity, remainingQuantity } = req.body;

    try {
      const pool = getPool();
      await pool.query(
        `UPDATE stock_status
         SET available_quantity = ?, sold_quantity = ?, remaining_quantity = ?
         WHERE product_name = ?`,
        [availableQuantity, soldQuantity, remainingQuantity, productName]
      );
      res.json({ success: true, message: 'Stock updated' });
    } catch (e) {
      res.status(500).json({ success: false, message: 'Failed to update stock', error: String(e.message || e) });
    }
  }
);

router.delete('/:productName', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    await pool.query('DELETE FROM stock_status WHERE product_name = ?', [req.params.productName]);
    res.json({ success: true, message: 'Stock deleted' });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to delete stock' });
  }
});

module.exports = router;

