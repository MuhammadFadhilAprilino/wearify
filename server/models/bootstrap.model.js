import { pool, withTransaction } from '../config/db.js';
import { distributeStock } from '../utils/distributeStock.js';
import { hashSecret } from '../utils/credentials.js';
import { seed } from './seed.model.js';
import { one, query, storeNowSql } from './_helpers.js';
import { getActivities } from './activity.model.js';
import { getLogs } from './auditLog.model.js';
import { getCategories } from './category.model.js';
import { getOpnameHistory } from './opname.model.js';
import { getProducts } from './product.model.js';
import { getReturns } from './return.model.js';
import { getSettings } from './settings.model.js';
import { getStockInHistory } from './stockIn.model.js';
import { getTransactions } from './transaction.model.js';
import { getCashiers } from './user.model.js';

async function ensureSchemaCompatibility(connection = pool) {
  const categoryActive = await query(
    connection,
    `SELECT COLUMN_NAME
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'categories'
       AND COLUMN_NAME = 'active'`,
  );

  if (categoryActive.length === 0) {
    await connection.query('ALTER TABLE categories ADD COLUMN active BOOLEAN NOT NULL DEFAULT TRUE AFTER gender');
  }

  const transactionStatus = await one(
    connection,
    `SELECT COLUMN_TYPE
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE()
       AND TABLE_NAME = 'transactions'
       AND COLUMN_NAME = 'status'`,
  );

  if (transactionStatus && !String(transactionStatus.COLUMN_TYPE).includes("'Retur'")) {
    await connection.query("ALTER TABLE transactions MODIFY status ENUM('Selesai', 'Retur', 'Void') NOT NULL DEFAULT 'Selesai'");
  }
}

export async function ensureSeedData() {
  await ensureSchemaCompatibility();
  await withTransaction(async (connection) => {
    const existing = await one(connection, 'SELECT COUNT(*) AS total FROM users');
    if (Number(existing.total) > 0) return;

    for (const user of seed.users) {
      await connection.query(
        'INSERT INTO users (name, email, password_hash, pin_hash, role, active) VALUES (?, ?, ?, ?, ?, ?)',
        [
          user.name,
          user.email || null,
          user.password ? hashSecret(user.password) : null,
          user.pin ? hashSecret(user.pin) : null,
          user.role,
          user.active,
        ],
      );
    }

    await connection.query(
      `INSERT INTO store_settings
        (id, store_name, phone, address, return_limit_days, best_seller_threshold)
       VALUES (1, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        store_name = VALUES(store_name),
        phone = VALUES(phone),
        address = VALUES(address),
        return_limit_days = VALUES(return_limit_days),
        best_seller_threshold = VALUES(best_seller_threshold)`,
      [
        seed.settings.name,
        seed.settings.phone,
        seed.settings.address,
        seed.settings.returnLimitDays,
        seed.settings.bestSellerThreshold,
      ],
    );

    const categoryIds = new Map();
    for (const category of seed.categories) {
      const [result] = await connection.query(
        'INSERT INTO categories (name, gender) VALUES (?, ?)',
        [category.name, category.gender],
      );
      categoryIds.set(category.name, result.insertId);
    }

    for (const product of seed.products) {
      const [result] = await connection.query(
        `INSERT INTO products
          (category_id, sku, name, gender, price, min_stock, active, sold, image)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          categoryIds.get(product.category),
          product.sku,
          product.name,
          product.gender,
          product.price,
          product.minStock,
          product.active,
          product.sold,
          product.image || null,
        ],
      );

      for (const variant of distributeStock(product.colors, product.sizes, product.stock)) {
        await connection.query(
          'INSERT INTO product_variants (product_id, color, size, stock) VALUES (?, ?, ?, ?)',
          [result.insertId, variant.color, variant.size, variant.stock],
        );
      }
    }

    await connection.query(
      `INSERT INTO activities (icon, text, created_at) VALUES
        ('sale', 'Transaksi INV/2026/06/0002 berhasil diproses', ${storeNowSql()}),
        ('return', 'Retur RTR/2026/06/0001 dibuat oleh Rani', ${storeNowSql()}),
        ('package', 'Barang masuk untuk Blazer Oversize Hitam', ${storeNowSql()})`,
    );
    await connection.query(
      `INSERT INTO audit_logs (action, actor_name, description, detail, created_at)
       VALUES ('Login', 'Zahra Owner', 'Owner masuk ke sistem', 'Login demo', ${storeNowSql()})`,
    );
  });
}

export async function getBootstrapData() {
  await ensureSeedData();
  const [settings, cashiers, categories, products, transactions, returns, stockInHistory, opnameHistory, activities, logs] = await Promise.all([
    getSettings(),
    getCashiers(),
    getCategories(),
    getProducts(),
    getTransactions(),
    getReturns(),
    getStockInHistory(),
    getOpnameHistory(),
    getActivities(),
    getLogs(),
  ]);
  return { settings, cashiers, categories, products, transactions, returns, stockInHistory, opnameHistory, activities, logs };
}
