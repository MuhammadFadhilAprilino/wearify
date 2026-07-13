import { createDatabaseBackup } from '../utils/backup.js';

export async function generateBackupSql() {
  return createDatabaseBackup();
}
