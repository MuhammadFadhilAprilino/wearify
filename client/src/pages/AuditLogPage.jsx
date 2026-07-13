import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import { formatDate, formatTime, parseLocalDateTime } from '../utils/formatters.js';

export default function AuditLogPage({ logs }) {
  const [action, setAction] = useState('Semua');
  const [draftDate, setDraftDate] = useState('');
  const [date, setDate] = useState('');

  function getDateKey(value) {
    if (!value) return '';
    const parsed = parseLocalDateTime(value);
    if (Number.isNaN(parsed.getTime())) return String(value).slice(0, 10);
    const year = parsed.getFullYear();
    const month = String(parsed.getMonth() + 1).padStart(2, '0');
    const day = String(parsed.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const filtered = logs.filter((log) => {
    const matchAction = action === 'Semua' || log.action === action;
    const matchDate = !date || getDateKey(log.time) === date;
    return matchAction && matchDate;
  });

  return (
    <div className="card">
      <div className="toolbar">
        <select value={action} onChange={(e) => setAction(e.target.value)}>
          <option>Semua</option>
          <option>Login</option>
          <option>Penjualan</option>
          <option>Retur</option>
          <option>Void</option>
          <option>Stock Opname</option>
          <option>Barang Masuk</option>
          <option>Pengaturan</option>
        </select>
        <input type="date" value={draftDate} onChange={(e) => setDraftDate(e.target.value)} />
        <Button variant="secondary" onClick={() => setDate(draftDate)}>Terapkan</Button>
        <Button variant="ghost" onClick={() => { setDraftDate(''); setDate(''); }}>Reset</Button>
      </div>
      {date && <p className="report-range-label">Menampilkan audit log tanggal {formatDate(date)}.</p>}
      <DataTable
        columns={[
          { key: 'time', label: 'Waktu', render: (row) => `${formatDate(row.time)} ${formatTime(row.time)}` },
          { key: 'action', label: 'Aksi' },
          { key: 'actor', label: 'Pelaku' },
          { key: 'description', label: 'Deskripsi' },
          { key: 'detail', label: 'Detail' },
        ]}
        data={filtered}
      />
    </div>
  );
}
