import { pool, withTransaction } from '../config/db.js';
import { generateCode } from '../utils/generateCode.js';
import { formatDatabaseDateTime } from '../utils/time.js';
import { findVariantId, one, query, storeNowSql } from './_helpers.js';
import { getActivities } from './activity.model.js';
import { getLogs } from './auditLog.model.js';
import { getProducts } from './product.model.js';
import { getTransactions } from './transaction.model.js';

export async function getReturns(connection = pool) {
  const rows = await query(
    connection,
    `SELECT id, return_no, invoice, return_date, cashier_name, total, reason, note
     FROM returns ORDER BY return_date DESC, id DESC`,
  );
  return rows.map((row) => ({
    id: row.id,
    returnNo: row.return_no,
    invoice: row.invoice,
    date: formatDatabaseDateTime(row.return_date),
    cashier: row.cashier_name,
    total: Number(row.total),
    reason: row.reason,
    note: row.note || '',
  }));
}

export async function processReturn(data) {
  return withTransaction(async (connection) => {
    const transaction = await one(connection, 'SELECT id, status FROM transactions WHERE invoice = ?', [data.invoice]);
    if (!transaction || transaction.status === 'Void') throw new Error('Invoice tidak ditemukan atau sudah void.');
    const count = await one(connection, 'SELECT COUNT(*) AS total FROM returns');
    const returnNo = generateCode('RTR', count.total);
    const [returnResult] = await connection.query(
      `INSERT INTO returns
        (return_no, transaction_id, invoice, return_date, cashier_name, total, reason, note)
       VALUES (?, ?, ?, ${storeNowSql()}, ?, ?, ?, ?)`,
      [returnNo, transaction.id, data.invoice, data.cashier, data.total, data.reason, data.note || null],
    );

    for (const item of data.items || []) {
      const variant = await findVariantId(connection, item.productId, item.color, item.size);
      await connection.query(
        `INSERT INTO return_items
          (return_id, product_id, variant_id, product_name, color, size, price, return_qty, reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [returnResult.insertId, item.productId, variant.id, item.name, item.color, item.size, item.price, item.returnQty, item.reason],
      );
      await connection.query('UPDATE product_variants SET stock = stock + ? WHERE id = ?', [item.returnQty, variant.id]);
    }
    await connection.query("UPDATE transactions SET status = 'Retur' WHERE id = ? AND status <> 'Void'", [transaction.id]);
    await connection.query(`INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`, ['return', `Retur ${returnNo} dibuat dari ${data.invoice}`]);
    await connection.query(`INSERT INTO audit_logs (action, actor_name, description, detail, created_at) VALUES (?, ?, ?, ?, ${storeNowSql()})`, ['Retur', data.cashier, `Retur ${returnNo} dibuat`, data.invoice]);
    return {
      products: await getProducts(connection),
      transactions: await getTransactions(connection),
      returns: await getReturns(connection),
      activities: await getActivities(connection),
      logs: await getLogs(connection),
    };
  });
}
