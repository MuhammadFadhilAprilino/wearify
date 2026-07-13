import { pool, withTransaction } from '../config/db.js';
import { generateCode } from '../utils/generateCode.js';
import { formatDatabaseDateTime } from '../utils/time.js';
import { findVariantId, one, query, storeNowSql, variantKey } from './_helpers.js';
import { getActivities } from './activity.model.js';
import { getLogs } from './auditLog.model.js';
import { getProducts } from './product.model.js';

export async function getOpnameHistory(connection = pool) {
  const rows = await query(
    connection,
    `SELECT
      o.id, o.opname_no, o.opname_date, o.admin_name, o.note, o.status,
      p.id AS product_id, p.name AS product_name, p.sku, c.name AS category,
      v.color, v.size, oi.system_stock, oi.physical_stock, oi.diff_stock
     FROM stock_opnames o
     LEFT JOIN stock_opname_items oi ON oi.opname_id = o.id
     LEFT JOIN products p ON p.id = oi.product_id
     LEFT JOIN categories c ON c.id = p.category_id
     LEFT JOIN product_variants v ON v.id = oi.variant_id
     ORDER BY o.opname_date DESC, o.id DESC, oi.id`,
  );

  const opnames = new Map();
  for (const row of rows) {
    if (!opnames.has(row.id)) {
      opnames.set(row.id, {
        id: row.id,
        opnameNo: row.opname_no,
        date: formatDatabaseDateTime(row.opname_date),
        admin: row.admin_name,
        note: row.note || '',
        status: row.status,
        rows: [],
      });
    }
    if (row.product_id) {
      opnames.get(row.id).rows.push({
        id: `${row.product_id}-${variantKey(row.color, row.size)}`,
        productId: row.product_id,
        name: row.product_name,
        sku: row.sku,
        category: row.category,
        color: row.color,
        size: row.size,
        stock: Number(row.system_stock),
        physicalStock: Number(row.physical_stock),
        diff: Number(row.diff_stock),
      });
    }
  }
  return [...opnames.values()];
}

export async function finishOpname(opname) {
  return withTransaction(async (connection) => {
    const count = await one(connection, 'SELECT COUNT(*) AS total FROM stock_opnames');
    const opnameNo = generateCode('OPN', count.total);
    const [result] = await connection.query(
      `INSERT INTO stock_opnames (opname_no, opname_date, admin_name, note, status) VALUES (?, ${storeNowSql()}, ?, ?, ?)`,
      [opnameNo, opname.admin, opname.note || null, 'Selesai'],
    );
    for (const row of opname.rows) {
      const variant = await findVariantId(connection, row.productId, row.color, row.size);
      await connection.query(
        `INSERT INTO stock_opname_items
          (opname_id, product_id, variant_id, system_stock, physical_stock)
         VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, row.productId, variant.id, row.stock, row.physicalStock],
      );
      await connection.query('UPDATE product_variants SET stock = ? WHERE id = ?', [row.physicalStock, variant.id]);
    }
    await connection.query(`INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`, ['check', `Stock opname ${opnameNo} selesai`]);
    await connection.query(`INSERT INTO audit_logs (action, actor_name, description, detail, created_at) VALUES (?, ?, ?, ?, ${storeNowSql()})`, ['Stock Opname', opname.admin, 'Stock opname selesai', opnameNo]);
    return {
      products: await getProducts(connection),
      opnameHistory: await getOpnameHistory(connection),
      activities: await getActivities(connection),
      logs: await getLogs(connection),
    };
  });
}
