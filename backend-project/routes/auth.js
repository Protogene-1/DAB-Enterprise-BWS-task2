const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { getPool } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/login',
  [
    body('username').isString().trim().notEmpty(),
    body('password').isString().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, message: 'Invalid input', errors: errors.array() });
    }

    const { username, password } = req.body;
    try {
      const pool = getPool();
      const [rows] = await pool.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username]);
      if (!rows || rows.length === 0) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }
      const user = rows[0];
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
      }

      req.session.user = { id: user.id, username: user.username };
      return res.json({ success: true, message: 'Logged in', data: req.session.user });
    } catch (e) {
      return res.status(500).json({ success: false, message: 'Login failed' });
    }
  }
);

router.post('/register', async (req, res) => {
  const { username, password } = req.body;

  if (!username || typeof username !== 'string' || username.trim().length < 3) {
    return res.status(400).json({ success: false, message: 'Username must be at least 3 characters' });
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
  }

  try {
    const pool = getPool();
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ? LIMIT 1', [username.trim()]);
    if (existing.length > 0) {
      return res.status(409).json({ success: false, message: 'Username already taken' });
    }
    const password_hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username.trim(), password_hash]);
    return res.status(201).json({ success: true, message: 'Account created' });
  } catch (e) {
    console.error('Register error:', e);
    return res.status(500).json({ success: false, message: e.message || 'Registration failed' });
  }
});

router.post('/logout', requireAuth, (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true, message: 'Logged out' });
  });
});

module.exports = router;

