const express = require('express');
const { body, validationResult } = require('express-validator');
const { getPool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// INSERT only
router.post(
  '/',
  requireAuth,
  [
    body('productName').isString().trim().notEmpty(),
    body('category').isString().trim().notEmpty(),
    body('quantity').isInt({ min: 0 }),
    body('unitPrice').isDecimal({ decimal_digits: '2' }),
    body('totalPrice').isDecimal({ decimal_digits: '2' }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }

    const { productName, category, quantity, unitPrice, totalPrice } = req.body;

    try {
      const pool = getPool();
      await pool.query(
        'INSERT INTO product (product_name, category, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?)',
        [productName, category, quantity, unitPrice, totalPrice]
      );

      // Create/refresh stock_status initial row if missing
      await pool.query(
        'INSERT IGNORE INTO stock_status (product_name, available_quantity, sold_quantity, remaining_quantity) VALUES (?, ?, 0, ?)',
        [productName, quantity, quantity]
      );

      return res.status(201).json({ success: true, message: 'Product created' });
    } catch (e) {
      return res.status(500).json({ success: false, message: 'Could not create product', error: String(e.message || e) });
    }
  }
);

// Retrieve
router.get('/', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query('SELECT product_name, category, quantity, unit_price, total_price FROM product ORDER BY product_name');
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to retrieve products' });
  }
});

module.exports = router;

