import { pool } from '../config/db.js';
import { hashSecret, isHashedSecret, verifySecret } from '../utils/credentials.js';
import { bool, query } from './_helpers.js';
import { addLog } from './auditLog.model.js';

export async function getCashiers(connection = pool) {
  const rows = await query(
    connection,
    "SELECT id, name, pin_hash, active FROM users WHERE role = 'kasir' ORDER BY id",
  );
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    active: bool(row.active),
  }));
}

export async function loginAdmin({ email, password }) {
  const [rows] = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE role = 'admin' AND email = ? AND active = TRUE LIMIT 1",
    [email],
  );
  const user = rows[0];
  if (!user || !verifySecret(password, user.password_hash)) return null;
  if (!isHashedSecret(user.password_hash)) {
    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [hashSecret(password), user.id]);
  }
  await addLog('Login', user.name, 'Owner masuk ke sistem', 'Login database');
  return { role: 'admin', name: user.name, email: user.email };
}

export async function loginCashier({ cashierId, pin }) {
  const [rows] = await pool.query(
    "SELECT id, name, pin_hash, active FROM users WHERE id = ? AND role = 'kasir' LIMIT 1",
    [cashierId],
  );
  const cashier = rows[0];
  if (!cashier || !cashier.active || !verifySecret(pin, cashier.pin_hash)) return null;
  if (!isHashedSecret(cashier.pin_hash)) {
    await pool.query('UPDATE users SET pin_hash = ? WHERE id = ?', [hashSecret(pin), cashier.id]);
  }

  return {
    role: 'kasir',
    name: cashier.name,
    cashierId: cashier.id,
    active: Boolean(Number(cashier.active)),
  };
}

export async function isCashierActive(cashierId) {
  const [rows] = await pool.query(
    "SELECT active FROM users WHERE id = ? AND role = 'kasir' LIMIT 1",
    [cashierId],
  );
  return Boolean(rows[0]?.active);
}

export async function saveCashier(cashier) {
  const pin = String(cashier.pin || '');
  if (cashier.id) {
    await pool.query(
      "UPDATE users SET name = ?, pin_hash = COALESCE(NULLIF(?, ''), pin_hash), active = ? WHERE id = ? AND role = ?",
      [cashier.name, pin ? hashSecret(pin) : '', cashier.active, cashier.id, 'kasir'],
    );
  } else {
    await pool.query(
      'INSERT INTO users (name, pin_hash, role, active) VALUES (?, ?, ?, ?)',
      [cashier.name, hashSecret(pin), 'kasir', cashier.active],
    );
  }
  return getCashiers();
}
