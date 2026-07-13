import { generateBackupSql } from '../models/backup.model.js';

export async function downloadDatabaseBackup(_req, res) {
  const sql = await generateBackupSql();
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');

  res.setHeader('Content-Type', 'application/sql; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="wearify-backup-${stamp}.sql"`);
  res.send(sql);
}
