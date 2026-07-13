import Button from '../components/ui/Button.jsx';
import { formatDate } from '../utils/formatters.js';
import { DatabaseBackup } from 'lucide-react';
import { api } from '../services/api.js';

export default function BackupPage({ notify }) {
  async function downloadBackup() {
    try {
      const blob = await api.downloadBackup();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `wearify-backup-${new Date().toISOString().slice(0, 10)}.sql`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      notify('Backup database berhasil diunduh.', 'success');
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  return (
    <div className="backup-card card">
      <div className="backup-icon"><DatabaseBackup size={54} strokeWidth={1.5} /></div>
      <h3>Backup Database</h3>
      <p className="muted-text">Download salinan database dalam format .sql dari backend Wearify.</p>
      <Button size="lg" onClick={downloadBackup}>Download Backup Database (.sql)</Button>
      <small>Backup terakhir: {formatDate(new Date())}</small>
    </div>
  );
}
