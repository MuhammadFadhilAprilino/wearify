import { pool } from '../config/db.js';
import { formatDatabaseDateTime } from '../utils/time.js';
import { one, query, storeNowSql } from './_helpers.js';

export async function getActivities(connection = pool) {
  const rows = await query(
    connection,
    'SELECT id, icon, text, created_at FROM activities ORDER BY created_at DESC, id DESC LIMIT 5',
  );
  return rows.map((row) => ({
    id: row.id,
    icon: row.icon,
    text: row.text,
    time: formatDatabaseDateTime(row.created_at),
  }));
}

export async function addActivity(icon, text) {
  const [result] = await pool.query(
    `INSERT INTO activities (icon, text, created_at) VALUES (?, ?, ${storeNowSql()})`,
    [icon, text],
  );
  return result.insertId;
}
