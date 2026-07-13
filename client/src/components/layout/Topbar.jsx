import { formatDate } from '../../utils/formatters.js';

const pageTitles = {
  dashboard: 'Dashboard',
  pos: 'POS / Penjualan',
  returns: 'Retur Penjualan',
  transactions: 'Riwayat Transaksi',
  products: 'Produk',
  categories: 'Kategori',
  'stock-in': 'Barang Masuk',
  'stock-opname': 'Stock Opname',
  void: 'Void Transaksi',
  reports: 'Laporan',
  settings: 'Pengaturan Sistem',
  'audit-log': 'Audit Log',
  backup: 'Backup Database',
};

export default function Topbar({ activePage, session }) {
  return (
    <header className="topbar">
      <div>
        <h2>{pageTitles[activePage] || 'Wearify'}</h2>
        <p>Kelola stok, transaksi, dan laporan toko fashion dengan cepat.</p>
      </div>
      <div className="topbar-right">
        <span>{formatDate(new Date())}</span>
        <div className="topbar-profile">
          <div className="avatar light">{session.name.charAt(0)}</div>
          <div>
            <strong>{session.name}</strong>
            <small>{session.role === 'admin' ? 'Owner / Admin' : 'Kasir Aktif'}</small>
          </div>
        </div>
      </div>
    </header>
  );
}
