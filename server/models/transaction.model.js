import { pool, withTransaction } from '../config/db.js';
import { generateCode } from '../utils/generateCode.js';
import { formatDatabaseDateTime } from '../utils/time.js';
import { findVariantId, one, query, storeNowSql } from './_helpers.js';
import { getActivities } from './activity.model.js';
import { getLogs } from './auditLog.model.js';
import { getProducts } from './product.model.js';

export async function getTransactions(connection = pool) {
  const rows = await query(
    connection,
    `SELECT
      t.id, t.invoice, t.transaction_date, t.cashier_id, t.cashier_name, t.payment_method,
      CASE
        WHEN t.status <> 'Void' AND EXISTS (SELECT 1 FROM returns r WHERE r.transaction_id = t.id) THEN 'Retur'
        ELSE t.status
      END AS status,
      t.void_reason, t.void_at,
      i.product_id, i.product_name, i.color, i.size, i.price, i.qty
     FROM transactions t
     LEFT JOIN transaction_items i ON i.transaction_id = t.id
     ORDER BY t.transaction_date DESC, t.id DESC, i.id`,
  );

  const transactions = new Map();
  for (const row of rows) {
    if (!transactions.has(row.id)) {
      transactions.set(row.id, {
        id: row.id,
        invoice: row.invoice,
        date: formatDatabaseDateTime(row.transaction_date),
        cashierId: row.cashier_id ? Number(row.cashier_id) : undefined,
        cashier: row.cashier_name,
        paymentMethod: row.payment_method,
        status: row.status,
        voidReason: row.void_reason || undefined,
        voidAt: row.void_at ? formatDatabaseDateTime(row.void_at) : undefined,
        items: [],
      });
    }
    if (row.product_id) {
      transactions.get(row.id).items.push({
        productId: row.product_id,
        name: row.product_name,
        color: row.color,
        size: row.size,
        price: Number(row.price),
        qty: Number(row.qty),
      });
    }
  }
  return [...transactions.values()];
}

export async function checkout(payload) {
  return withTransaction(async (connection) => {
    const count = await one(connection, 'SELECT COUNT(*) AS total FROM transactions');
    const invoice = generateCode('INV', count.total);
    const [transaction] = await connection.query(
      `INSERT INTO transactions
        (invoice, transaction_date, cashier_id, cashier_name, payment_method, status)
       VALUES (?, ${storeNowSql()}, ?, ?, ?, 'Selesai')`,
      [invoice, payload.cashierId || null, payload.cashier, payload.paymentMethod],
    );
    for (const item of payload.cart) {
      const variant = await findVariantId(connection, item.id, item.selectedColor, item.selectedSize);
      if (Number(variant.stock) < Number(item.qty)) {
        throw new Error(`Stok ${item.name} ${item.selectedColor}/${item.selectedSize} tidak cukup.`);
      }
      await connection.query(
        `INSERT INTO transaction_items
          (transaction_id, product_id, variant_id, product_name, color, size, price, qty)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [transaction.insertId, item.id, variant.id, item.name, item.selectedColor, item.selectedSize, item.price, item.qty],
      );
      await connection.query('UPDATE product_variants SET stock = stock - ? WHERE id = ?', [item.qty, variant.id]);
      await connection.query('UPDATE products SET sold = sold + ? WHERE id = ?', [item.qty, item.id]);
    }
    await connection.query(`INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`, ['sale', `Transaksi ${invoice} berhasil diproses`]);
    await connection.query(`INSERT INTO audit_logs (action, actor_name, description, detail, created_at) VALUES (?, ?, ?, ?, ${storeNowSql()})`, ['Penjualan', payload.cashier, `Transaksi ${invoice} berhasil`, payload.paymentMethod]);
    return {
      invoice,
      products: await getProducts(connection),
      transactions: await getTransactions(connection),
      activities: await getActivities(connection),
      logs: await getLogs(connection),
    };
  });
}

export async function voidTransaction(id, reason, actor) {
  return withTransaction(async (connection) => {
    const trx = await one(connection, 'SELECT id, invoice, status FROM transactions WHERE id = ?', [id]);
    if (!trx || trx.status === 'Void') throw new Error('Transaksi tidak ditemukan atau sudah void.');
    const items = await query(connection, 'SELECT variant_id, qty FROM transaction_items WHERE transaction_id = ?', [id]);
    for (const item of items) {
      await connection.query('UPDATE product_variants SET stock = stock + ? WHERE id = ?', [item.qty, item.variant_id]);
    }
    await connection.query(
      `UPDATE transactions SET status = 'Void', void_reason = ?, void_at = ${storeNowSql()} WHERE id = ?`,
      [reason, id],
    );
    await connection.query(`INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`, ['alert', `Void transaksi ${trx.invoice}`]);
    await connection.query(`INSERT INTO audit_logs (action, actor_name, description, detail, created_at) VALUES (?, ?, ?, ?, ${storeNowSql()})`, ['Void', actor, `Transaksi ${trx.invoice} di-void`, reason]);
    return {
      products: await getProducts(connection),
      transactions: await getTransactions(connection),
      activities: await getActivities(connection),
      logs: await getLogs(connection),
    };
  });
}
