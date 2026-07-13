import { pool } from '../config/db.js';

function sqlValue(value) {
  if (value === null || value === undefined) return 'NULL';
  if (value instanceof Date) {
    return `'${value.toISOString().slice(0, 19).replace('T', ' ')}'`;
  }
  if (Buffer.isBuffer(value)) {
    return `X'${value.toString('hex')}'`;
  }
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  return `'${String(value).replace(/\\/g, '\\\\').replace(/'/g, "''")}'`;
}

function identifier(name) {
  return `\`${String(name).replace(/`/g, '``')}\``;
}

export async function createDatabaseBackup() {
  const connection = await pool.getConnection();
  try {
    const database = connection.config.database;
    const [tables] = await connection.query('SHOW FULL TABLES WHERE Table_type = "BASE TABLE"');
    const tableKey = `Tables_in_${database}`;
    const lines = [
      '-- Wearify database backup',
      `-- Database: ${database}`,
      `-- Generated at: ${new Date().toISOString()}`,
      '',
      'SET FOREIGN_KEY_CHECKS = 0;',
      '',
    ];

    for (const table of tables) {
      const tableName = table[tableKey];
      const [[createRow]] = await connection.query(`SHOW CREATE TABLE ${identifier(tableName)}`);
      const [rows] = await connection.query(`SELECT * FROM ${identifier(tableName)}`);

      lines.push(`DROP TABLE IF EXISTS ${identifier(tableName)};`);
      lines.push(`${createRow['Create Table']};`);
      lines.push('');

      if (rows.length) {
        const columns = Object.keys(rows[0]);
        const columnSql = columns.map(identifier).join(', ');
        for (const row of rows) {
          const values = columns.map((column) => sqlValue(row[column])).join(', ');
          lines.push(`INSERT INTO ${identifier(tableName)} (${columnSql}) VALUES (${values});`);
        }
        lines.push('');
      }
    }

    lines.push('SET FOREIGN_KEY_CHECKS = 1;');
    lines.push('');
    return lines.join('\n');
  } finally {
    connection.release();
  }
}
