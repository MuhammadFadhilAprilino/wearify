import { pool, withTransaction } from '../config/db.js';
import { hashSecret } from '../utils/credentials.js';
import { one } from './_helpers.js';

export async function getSettings(connection = pool) {
  const settings = await one(
    connection,
    `SELECT store_name, phone, address, return_limit_days, best_seller_threshold
     FROM store_settings WHERE id = 1`,
  );
  const owner = await one(
    connection,
    "SELECT id, name, email FROM users WHERE role = 'admin' ORDER BY id LIMIT 1",
  );

  return {
    name: settings?.store_name || '',
    phone: settings?.phone || '',
    address: settings?.address || '',
    returnLimitDays: settings?.return_limit_days || 7,
    bestSellerThreshold: settings?.best_seller_threshold || 10,
    ownerName: owner?.name || '',
    ownerEmail: owner?.email || '',
    ownerPassword: '',
  };
}

export async function saveSettings(settings) {
  await withTransaction(async (connection) => {
    await connection.query(
      `UPDATE store_settings SET store_name = ?, phone = ?, address = ?,
        return_limit_days = ?, best_seller_threshold = ? WHERE id = 1`,
      [settings.name, settings.phone, settings.address, settings.returnLimitDays, settings.bestSellerThreshold],
    );
    const ownerPassword = String(settings.ownerPassword || '');
    if (ownerPassword) {
      await connection.query(
        "UPDATE users SET name = ?, email = ?, password_hash = ? WHERE role = 'admin' ORDER BY id LIMIT 1",
        [settings.ownerName, settings.ownerEmail, hashSecret(ownerPassword)],
      );
    } else {
      await connection.query(
        "UPDATE users SET name = ?, email = ? WHERE role = 'admin' ORDER BY id LIMIT 1",
        [settings.ownerName, settings.ownerEmail],
      );
    }
  });
  return getSettings();
}
