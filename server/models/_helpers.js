import { currentStoreDateTimeSql } from '../utils/time.js';

export function bool(value) {
  return Boolean(Number(value));
}

export function variantKey(color, size) {
  return `${color}::${size}`;
}

export function storeNowSql() {
  return currentStoreDateTimeSql();
}

export async function one(connection, sql, params = []) {
  const [rows] = await connection.query(sql, params);
  return rows[0] || null;
}

export async function query(connection, sql, params = []) {
  const [rows] = await connection.query(sql, params);
  return rows;
}

export async function findVariantId(connection, productId, color, size) {
  const variant = await one(
    connection,
    'SELECT id, stock FROM product_variants WHERE product_id = ? AND color = ? AND size = ?',
    [productId, color, size],
  );
  if (!variant) throw new Error(`Varian ${color}/${size} tidak ditemukan.`);
  return variant;
}
