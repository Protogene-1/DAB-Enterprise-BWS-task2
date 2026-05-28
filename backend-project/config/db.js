const mysql = require('mysql2/promise');
require('dotenv').config();

const DB_NAME = process.env.DB_NAME || 'protogene';

const pool = mysql.createPool({
  host:     process.env.DB_HOST || 'localhost',
  user:     process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function initDb() {
  // 1. Create database if missing
  const admin = await mysql.createConnection({
    host:     process.env.DB_HOST || 'localhost',
    user:     process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
  });
  await admin.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
  await admin.end();

  // 2. Create tables one by one (avoids multipleStatements requirement)
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            INT          NOT NULL AUTO_INCREMENT,
      username      VARCHAR(100) NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id),
      UNIQUE KEY uq_users_username (username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS product (
      product_name VARCHAR(150)  NOT NULL,
      category     VARCHAR(120)  NOT NULL,
      quantity     INT           NOT NULL,
      unit_price   DECIMAL(12,2) NOT NULL,
      total_price  DECIMAL(12,2) NOT NULL,
      PRIMARY KEY (product_name)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS sales (
      id               INT           NOT NULL AUTO_INCREMENT,
      product_name     VARCHAR(150)  NOT NULL,
      sold_quantity    INT           NOT NULL,
      sold_unit_price  DECIMAL(12,2) NOT NULL,
      sold_total_price DECIMAL(12,2) NOT NULL,
      sales_date       DATE          NOT NULL,
      PRIMARY KEY (id),
      CONSTRAINT fk_sales_product
        FOREIGN KEY (product_name) REFERENCES product(product_name)
        ON UPDATE CASCADE ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS stock_status (
      product_name       VARCHAR(150) NOT NULL,
      available_quantity INT          NOT NULL,
      sold_quantity      INT          NOT NULL DEFAULT 0,
      remaining_quantity INT          NOT NULL,
      updated_at         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (product_name),
      CONSTRAINT fk_stock_product
        FOREIGN KEY (product_name) REFERENCES product(product_name)
        ON UPDATE CASCADE ON DELETE RESTRICT
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
  `);

  // 3. Seed default admin if no users exist
  const [[{ cnt }]] = await pool.query('SELECT COUNT(*) AS cnt FROM users');
  if (cnt === 0) {
    const bcrypt = require('bcryptjs');
    const username = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@12345';
    const password_hash = await bcrypt.hash(password, 10);
    await pool.query('INSERT INTO users (username, password_hash) VALUES (?, ?)', [username, password_hash]);
    console.log(`Seeded default user: ${username} / ${password}`);
  }

  console.log(`Database "${DB_NAME}" ready.`);
}

function getPool() {
  return pool;
}

module.exports = { initDb, getPool };
