const { getPool } = require('../config/db');

async function requireAuth(req, res, next) {
  try {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ success: false, message: 'Not authenticated' });
    }
    next();
  } catch (e) {
    res.status(500).json({ success: false, message: 'Auth error' });
  }
}

module.exports = { requireAuth };

