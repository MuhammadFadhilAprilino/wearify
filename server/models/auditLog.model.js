import { pool } from '../config/db.js';
import { formatDatabaseDateTime } from '../utils/time.js';
import { query, storeNowSql } from './_helpers.js';

export async function getLogs(connection = pool) {
  const rows = await query(
    connection,
    'SELECT id, action, actor_name, description, detail, created_at FROM audit_logs ORDER BY created_at DESC, id DESC LIMIT 100',
  );
  return rows.map((row) => ({
    id: row.id,
    action: row.action,
    actor: row.actor_name,
    description: row.description,
    detail: row.detail || '-',
    time: formatDatabaseDateTime(row.created_at),
  }));
}

export async function addLog(action, actor, description, detail = '-') {
  const [result] = await pool.query(
    `INSERT INTO audit_logs (action, actor_name, description, detail, created_at)
     VALUES (?, ?, ?, ?, ${storeNowSql()})`,
    [action, actor, description, detail],
  );
  return result.insertId;
}
