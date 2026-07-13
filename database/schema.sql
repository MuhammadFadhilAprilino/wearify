-- Wearify MySQL schema
-- Generated from the Wearify API data model.
-- Recommended MySQL version: 8.0+

CREATE DATABASE IF NOT EXISTS wearify
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE wearify;

SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS stock_opname_items;
DROP TABLE IF EXISTS stock_opnames;
DROP TABLE IF EXISTS stock_in;
DROP TABLE IF EXISTS return_items;
DROP TABLE IF EXISTS returns;
DROP TABLE IF EXISTS transaction_items;
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS activities;
DROP TABLE IF EXISTS audit_logs;
DROP TABLE IF EXISTS product_variants;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS store_settings;
DROP TABLE IF EXISTS users;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NULL,
  password_hash VARCHAR(255) NULL,
  pin_hash VARCHAR(255) NULL,
  role ENUM('admin', 'kasir') NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_users_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE store_settings (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  store_name VARCHAR(150) NOT NULL,
  phone VARCHAR(30) NULL,
  address TEXT NULL,
  return_limit_days INT UNSIGNED NOT NULL DEFAULT 7,
  best_seller_threshold INT UNSIGNED NOT NULL DEFAULT 10,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT chk_store_settings_single_row CHECK (id = 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE categories (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  gender ENUM('Pria', 'Wanita', 'Unisex') NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_categories_name UNIQUE (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  category_id BIGINT UNSIGNED NOT NULL,
  sku VARCHAR(50) NOT NULL,
  name VARCHAR(150) NOT NULL,
  gender ENUM('Pria', 'Wanita', 'Unisex') NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  min_stock INT UNSIGNED NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sold INT UNSIGNED NOT NULL DEFAULT 0,
  image LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_products_sku UNIQUE (sku),
  CONSTRAINT fk_products_category
    FOREIGN KEY (category_id) REFERENCES categories(id)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE product_variants (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  product_id BIGINT UNSIGNED NOT NULL,
  color VARCHAR(50) NOT NULL,
  size VARCHAR(30) NOT NULL,
  stock INT UNSIGNED NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_product_variants_product_color_size UNIQUE (product_id, color, size),
  CONSTRAINT fk_product_variants_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  invoice VARCHAR(50) NOT NULL,
  transaction_date DATETIME NOT NULL,
  cashier_id BIGINT UNSIGNED NULL,
  cashier_name VARCHAR(100) NOT NULL,
  payment_method ENUM('Tunai', 'QRIS', 'Transfer') NOT NULL,
  status ENUM('Selesai', 'Retur', 'Void') NOT NULL DEFAULT 'Selesai',
  void_reason TEXT NULL,
  void_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_transactions_invoice UNIQUE (invoice),
  CONSTRAINT fk_transactions_cashier
    FOREIGN KEY (cashier_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_transactions_date (transaction_date),
  INDEX idx_transactions_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE transaction_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  transaction_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  variant_id BIGINT UNSIGNED NULL,
  product_name VARCHAR(150) NOT NULL,
  color VARCHAR(50) NOT NULL,
  size VARCHAR(30) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  qty INT UNSIGNED NOT NULL,
  subtotal DECIMAL(12,2) GENERATED ALWAYS AS (price * qty) STORED,

  CONSTRAINT fk_transaction_items_transaction
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_transaction_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_transaction_items_variant
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_transaction_items_product (product_id),
  INDEX idx_transaction_items_variant (variant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE returns (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  return_no VARCHAR(50) NOT NULL,
  transaction_id BIGINT UNSIGNED NOT NULL,
  invoice VARCHAR(50) NOT NULL,
  return_date DATETIME NOT NULL,
  cashier_id BIGINT UNSIGNED NULL,
  cashier_name VARCHAR(100) NOT NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  reason VARCHAR(150) NOT NULL,
  note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_returns_return_no UNIQUE (return_no),
  CONSTRAINT fk_returns_transaction
    FOREIGN KEY (transaction_id) REFERENCES transactions(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_returns_cashier
    FOREIGN KEY (cashier_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_returns_invoice (invoice),
  INDEX idx_returns_date (return_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE return_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  return_id BIGINT UNSIGNED NOT NULL,
  transaction_item_id BIGINT UNSIGNED NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  variant_id BIGINT UNSIGNED NULL,
  product_name VARCHAR(150) NOT NULL,
  color VARCHAR(50) NOT NULL,
  size VARCHAR(30) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  return_qty INT UNSIGNED NOT NULL,
  reason VARCHAR(150) NOT NULL,
  subtotal DECIMAL(12,2) GENERATED ALWAYS AS (price * return_qty) STORED,

  CONSTRAINT fk_return_items_return
    FOREIGN KEY (return_id) REFERENCES returns(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_return_items_transaction_item
    FOREIGN KEY (transaction_item_id) REFERENCES transaction_items(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,
  CONSTRAINT fk_return_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_return_items_variant
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_return_items_product (product_id),
  INDEX idx_return_items_variant (variant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_in (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  batch_no VARCHAR(50) NOT NULL,
  stock_in_date DATE NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  variant_id BIGINT UNSIGNED NOT NULL,
  qty INT UNSIGNED NOT NULL,
  current_stock_before INT UNSIGNED NOT NULL DEFAULT 0,
  admin_id BIGINT UNSIGNED NULL,
  admin_name VARCHAR(100) NOT NULL,
  note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT uq_stock_in_batch_no UNIQUE (batch_no),
  CONSTRAINT fk_stock_in_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_stock_in_variant
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_stock_in_admin
    FOREIGN KEY (admin_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_stock_in_date (stock_in_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_opnames (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  opname_no VARCHAR(50) NOT NULL,
  opname_date DATETIME NOT NULL,
  admin_id BIGINT UNSIGNED NULL,
  admin_name VARCHAR(100) NOT NULL,
  note TEXT NULL,
  status ENUM('Selesai', 'Dibatalkan') NOT NULL DEFAULT 'Selesai',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT uq_stock_opnames_opname_no UNIQUE (opname_no),
  CONSTRAINT fk_stock_opnames_admin
    FOREIGN KEY (admin_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_stock_opnames_date (opname_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE stock_opname_items (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  opname_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  variant_id BIGINT UNSIGNED NOT NULL,
  system_stock INT UNSIGNED NOT NULL,
  physical_stock INT UNSIGNED NOT NULL,
  diff_stock INT GENERATED ALWAYS AS (CAST(physical_stock AS SIGNED) - CAST(system_stock AS SIGNED)) STORED,

  CONSTRAINT fk_stock_opname_items_opname
    FOREIGN KEY (opname_id) REFERENCES stock_opnames(id)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT fk_stock_opname_items_product
    FOREIGN KEY (product_id) REFERENCES products(id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_stock_opname_items_variant
    FOREIGN KEY (variant_id) REFERENCES product_variants(id)
    ON UPDATE CASCADE,

  INDEX idx_stock_opname_items_variant (variant_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  action VARCHAR(100) NOT NULL,
  actor_id BIGINT UNSIGNED NULL,
  actor_name VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  detail TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_audit_logs_actor
    FOREIGN KEY (actor_id) REFERENCES users(id)
    ON DELETE SET NULL
    ON UPDATE CASCADE,

  INDEX idx_audit_logs_created_at (created_at),
  INDEX idx_audit_logs_action (action)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE activities (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  icon VARCHAR(50) NOT NULL,
  text TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  INDEX idx_activities_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed settings for the first API bootstrap.
INSERT INTO store_settings (
  id,
  store_name,
  phone,
  address,
  return_limit_days,
  best_seller_threshold
) VALUES (
  1,
  'Wearify Store',
  '0812-3456-7890',
  'Jl. Fashion UMKM No. 17, Yogyakarta',
  7,
  10
);
