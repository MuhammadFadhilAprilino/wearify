import { pool, withTransaction } from '../config/db.js';
import { bool, query } from './_helpers.js';
import { getProducts } from './product.model.js';

export async function getCategories(connection = pool) {
  const rows = await query(connection, 'SELECT id, name, gender, active FROM categories ORDER BY id');
  return rows.map((row) => ({ ...row, active: bool(row.active) }));
}

export async function saveCategory(category) {
  await withTransaction(async (connection) => {
    if (category.id) {
      await connection.query(
        'UPDATE categories SET name = ?, gender = ?, active = ? WHERE id = ?',
        [category.name, category.gender, category.active ?? true, category.id],
      );
    } else {
      await connection.query(
        'INSERT INTO categories (name, gender, active) VALUES (?, ?, ?)',
        [category.name, category.gender, category.active ?? true],
      );
    }
  });
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return { categories, products };
}

export async function toggleCategory(id) {
  await pool.query('UPDATE categories SET active = NOT active WHERE id = ?', [id]);
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  return { categories, products };
}
