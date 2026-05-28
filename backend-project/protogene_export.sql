-- ============================================================
--  protogene — Full Database Export
--  App: DAB Enterprise Business Warehouse System
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- Database
-- ------------------------------------------------------------
CREATE DATABASE IF NOT EXISTS `protogene`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `protogene`;

-- ------------------------------------------------------------
-- 1. users
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users` (
  `id`            INT          NOT NULL AUTO_INCREMENT,
  `username`      VARCHAR(100) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at`    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. product
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `product`;
CREATE TABLE `product` (
  `product_name` VARCHAR(150)  NOT NULL,
  `category`     VARCHAR(120)  NOT NULL,
  `quantity`     INT           NOT NULL,
  `unit_price`   DECIMAL(12,2) NOT NULL,
  `total_price`  DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (`product_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. sales  (depends on product)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `sales`;
CREATE TABLE `sales` (
  `id`               INT           NOT NULL AUTO_INCREMENT,
  `product_name`     VARCHAR(150)  NOT NULL,
  `sold_quantity`    INT           NOT NULL,
  `sold_unit_price`  DECIMAL(12,2) NOT NULL,
  `sold_total_price` DECIMAL(12,2) NOT NULL,
  `sales_date`       DATE          NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_sales_product` (`product_name`),
  KEY `idx_sales_date`    (`sales_date`),
  CONSTRAINT `fk_sales_product`
    FOREIGN KEY (`product_name`) REFERENCES `product` (`product_name`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 4. stock_status  (depends on product)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS `stock_status`;
CREATE TABLE `stock_status` (
  `product_name`       VARCHAR(150) NOT NULL,
  `available_quantity` INT          NOT NULL,
  `sold_quantity`      INT          NOT NULL DEFAULT 0,
  `remaining_quantity` INT          NOT NULL,
  `updated_at`         TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`product_name`),
  CONSTRAINT `fk_stock_product`
    FOREIGN KEY (`product_name`) REFERENCES `product` (`product_name`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- End of export
-- NOTE: The backend auto-seeds admin / Admin@12345 on first run.
--       To import: mysql -u root -p < protogene_export.sql
-- ============================================================
