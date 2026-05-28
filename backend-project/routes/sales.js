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
    body('soldQuantity').isInt({ min: 1 }),
    body('soldUnitPrice').isDecimal({ decimal_digits: '2' }),
    body('soldTotalPrice').isDecimal({ decimal_digits: '2' }),
    body('salesDate').isISO8601().toDate(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }

    const { productName, soldQuantity, soldUnitPrice, soldTotalPrice, salesDate } = req.body;
    const sales_date = new Date(salesDate).toISOString().slice(0, 10);

    try {
      const pool = getPool();
      await pool.query(
        'INSERT INTO sales (product_name, sold_quantity, sold_unit_price, sold_total_price, sales_date) VALUES (?, ?, ?, ?, ?)',
        [productName, soldQuantity, soldUnitPrice, soldTotalPrice, sales_date]
      );

      // Update stock_status based on latest aggregates
      await pool.query(
        `UPDATE stock_status ss
         SET
           sold_quantity = (SELECT COALESCE(SUM(s.sold_quantity),0) FROM sales s WHERE s.product_name = ss.product_name),
           available_quantity = (SELECT p.quantity FROM product p WHERE p.product_name = ss.product_name),
           remaining_quantity = (SELECT p.quantity FROM product p WHERE p.product_name = ss.product_name)
             - (SELECT COALESCE(SUM(s2.sold_quantity),0) FROM sales s2 WHERE s2.product_name = ss.product_name)
         WHERE ss.product_name = ?`,
        [productName]
      );

      return res.status(201).json({ success: true, message: 'Sale recorded' });
    } catch (e) {
      return res.status(500).json({ success: false, message: 'Could not record sale', error: String(e.message || e) });
    }
  }
);

router.get('/', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, product_name, sold_quantity, sold_unit_price, sold_total_price, sales_date
       FROM sales ORDER BY sales_date DESC, id DESC`
    );
    res.json({ success: true, data: rows });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to retrieve sales' });
  }
});

module.exports = router;

