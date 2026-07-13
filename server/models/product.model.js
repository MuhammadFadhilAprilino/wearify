import { pool, withTransaction } from '../config/db.js';
import { bool, one, query, variantKey } from './_helpers.js';

async function findCategoryId(connection, name, gender = 'Unisex') {
  const category = await one(connection, 'SELECT id FROM categories WHERE name = ?', [name]);
  if (category) return category.id;
  const [result] = await connection.query('INSERT INTO categories (name, gender) VALUES (?, ?)', [name, gender]);
  return result.insertId;
}

export async function getProducts(connection = pool) {
  const rows = await query(
    connection,
    `SELECT
      p.id, p.sku, p.name, p.gender, p.price, p.min_stock, p.active, p.sold, p.image,
      c.name AS category,
      v.color, v.size, v.stock
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN product_variants v ON v.product_id = p.id
     ORDER BY p.id, v.id`,
  );

  const products = new Map();
  for (const row of rows) {
    if (!products.has(row.id)) {
      products.set(row.id, {
        id: row.id,
        sku: row.sku,
        name: row.name,
        category: row.category,
        gender: row.gender,
        colors: [],
        sizes: [],
        variantStocks: {},
        price: Number(row.price),
        stock: 0,
        minStock: Number(row.min_stock),
        active: bool(row.active),
        sold: Number(row.sold),
        image: row.image || '',
      });
    }
    const product = products.get(row.id);
    if (row.color && !product.colors.includes(row.color)) product.colors.push(row.color);
    if (row.size && !product.sizes.includes(row.size)) product.sizes.push(row.size);
    if (row.color && row.size) {
      product.variantStocks[variantKey(row.color, row.size)] = Number(row.stock);
      product.stock += Number(row.stock);
    }
  }

  return [...products.values()];
}

export async function saveProduct(product) {
  return withTransaction(async (connection) => {
    const categoryId = await findCategoryId(connection, product.category, product.gender);
    let productId = product.id;
    if (productId) {
      await connection.query(
        `UPDATE products SET category_id = ?, sku = ?, name = ?, gender = ?, price = ?,
          min_stock = ?, active = ?, image = ? WHERE id = ?`,
        [categoryId, product.sku, product.name, product.gender, product.price, product.minStock, product.active, product.image || null, productId],
      );
    } else {
      const [result] = await connection.query(
        `INSERT INTO products (category_id, sku, name, gender, price, min_stock, active, sold, image)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)`,
        [categoryId, product.sku, product.name, product.gender, product.price, product.minStock, product.active, product.image || null],
      );
      productId = result.insertId;
    }

    const variants = product.variantStocks || {};
    for (const [key, stock] of Object.entries(variants)) {
      const [color, size] = key.split('::');
      await connection.query(
        `INSERT INTO product_variants (product_id, color, size, stock)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE stock = VALUES(stock)`,
        [productId, color, size, Number(stock || 0)],
      );
    }

    return getProducts(connection);
  });
}

export async function toggleProduct(id) {
  await pool.query('UPDATE products SET active = NOT active WHERE id = ?', [id]);
  return getProducts();
}
