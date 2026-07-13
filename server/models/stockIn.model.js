import { pool, withTransaction } from '../config/db.js';
import { generateCode } from '../utils/generateCode.js';
import { findVariantId, one, query, storeNowSql } from './_helpers.js';
import { getActivities } from './activity.model.js';
import { getLogs } from './auditLog.model.js';
import { getProducts } from './product.model.js';

export async function getStockInHistory(connection = pool) {
  const rows = await query(
    connection,
    `SELECT s.id, s.batch_no, s.stock_in_date, s.qty, s.admin_name, s.note,
      p.name AS product_name, c.name AS category, v.color, v.size
     FROM stock_in s
     JOIN products p ON p.id = s.product_id
     JOIN categories c ON c.id = p.category_id
     JOIN product_variants v ON v.id = s.variant_id
     ORDER BY s.stock_in_date DESC, s.id DESC`,
  );
  return rows.map((row) => ({
    id: row.id,
    batchNo: row.batch_no,
    date: row.stock_in_date,
    productName: row.product_name,
    category: row.category,
    color: row.color,
    size: row.size,
    qty: Number(row.qty),
    admin: row.admin_name,
    note: row.note || '',
  }));
}

export async function saveStockIn(record) {
  return withTransaction(async (connection) => {
    const variant = await findVariantId(connection, record.productId, record.color, record.size);
    const count = await one(connection, 'SELECT COUNT(*) AS total FROM stock_in');
    const batchNo = generateCode('BCH', count.total);
    await connection.query(
      `INSERT INTO stock_in
        (batch_no, stock_in_date, product_id, variant_id, qty, current_stock_before, admin_name, note)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [batchNo, record.date, record.productId, variant.id, record.qty, variant.stock, record.admin, record.note || null],
    );
    await connection.query('UPDATE product_variants SET stock = stock + ? WHERE id = ?', [record.qty, variant.id]);
    await connection.query(`INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`, ['package', `Barang masuk ${record.productName} ${record.color}/${record.size} sebanyak ${record.qty} pcs`]);
    await connection.query(`INSERT INTO audit_logs (action, actor_name, description, detail, created_at) VALUES (?, ?, ?, ?, ${storeNowSql()})`, ['Barang Masuk', record.admin, 'Barang masuk disimpan', record.productName]);
    return {
      products: await getProducts(connection),
      stockInHistory: await getStockInHistory(connection),
      activities: await getActivities(connection),
      logs: await getLogs(connection),
    };
  });
}
