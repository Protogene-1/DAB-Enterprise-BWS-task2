const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { getPool } = require('../config/db');

const router = express.Router();

function toISODate(d) {
  if (d instanceof Date) return d.toISOString().slice(0, 10);
  return d;
}

// Daily sales report
router.get('/sales/daily', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    const date = toISODate(req.query.date || new Date());

    const [rows] = await pool.query(
      `SELECT s.sales_date,
              p.product_name,
              p.category,
              SUM(s.sold_quantity) AS total_sold_quantity,
              SUM(s.sold_total_price) AS total_sold_total_price
       FROM sales s
       JOIN product p ON p.product_name = s.product_name
       WHERE s.sales_date = ?
       GROUP BY s.sales_date, p.product_name, p.category
       ORDER BY p.product_name`,
      [date]
    );

    res.json({ success: true, data: { date, rows } });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to generate sales report' });
  }
});

// Daily stock status report (Product name, stored qty, sold qty, remaining qty)
router.get('/stock/daily', requireAuth, async (req, res) => {
  try {
    const pool = getPool();
    const date = toISODate(req.query.date || new Date());

    // stored quantity = product.quantity
    // sold quantity for the day = sum of sales on that date
    // remaining = stored - sold(all-time?) requirement says Remaining Quantity (likely after sales). We'll interpret remaining as (stored - sold up to that date).

    const [rows] = await pool.query(
      `SELECT p.product_name,
              p.quantity AS stored_quantity,
              COALESCE(SUM(CASE WHEN s.sales_date <= ? THEN s.sold_quantity ELSE 0 END), 0) AS sold_quantity_up_to_date,
              (p.quantity - COALESCE(SUM(CASE WHEN s.sales_date <= ? THEN s.sold_quantity ELSE 0 END), 0)) AS remaining_quantity
       FROM product p
       LEFT JOIN sales s ON s.product_name = p.product_name
       GROUP BY p.product_name, p.quantity
       ORDER BY p.product_name`,
      [date, date]
    );

    res.json({ success: true, data: { date, rows } });
  } catch (e) {
    res.status(500).json({ success: false, message: 'Failed to generate stock report' });
  }
});

module.exports = router;

