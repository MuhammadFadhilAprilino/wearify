import Button from '../ui/Button.jsx';
import {
  Archive,
  BarChart3,
  Boxes,
  ClipboardCheck,
  Clock3,
  PackagePlus,
  ReceiptText,
  RotateCcw,
  Settings,
  ShoppingCart,
  Tags,
  UserRoundX,
} from 'lucide-react';

const baseMenus = [
  { key: 'dashboard', label: 'Dashboard', icon: BarChart3, roles: ['admin', 'kasir'] },
  { key: 'pos', label: 'POS / Penjualan', icon: ShoppingCart, roles: ['admin', 'kasir'] },
  { key: 'returns', label: 'Retur Penjualan', icon: RotateCcw, roles: ['admin', 'kasir'] },
  { key: 'transactions', label: 'Riwayat Transaksi', icon: ReceiptText, roles: ['admin', 'kasir'] },
  { key: 'products', label: 'Produk', icon: Boxes, roles: ['admin'] },
  { key: 'categories', label: 'Kategori', icon: Tags, roles: ['admin'] },
  { key: 'stock-in', label: 'Barang Masuk', icon: PackagePlus, roles: ['admin'] },
  { key: 'stock-opname', label: 'Stock Opname', icon: ClipboardCheck, roles: ['admin'] },
  { key: 'void', label: 'Void Transaksi', icon: UserRoundX, roles: ['admin', 'kasir'] },
  { key: 'reports', label: 'Laporan', icon: BarChart3, roles: ['admin'] },
  { key: 'settings', label: 'Pengaturan Sistem', icon: Settings, roles: ['admin'] },
  { key: 'audit-log', label: 'Audit Log', icon: Clock3, roles: ['admin'] },
  { key: 'backup', label: 'Backup Database', icon: Archive, roles: ['admin'] },
];

export default function Sidebar({ session, activePage, onNavigate, onLogout }) {
  const menus = baseMenus.filter((menu) => menu.roles.includes(session.role));

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">W</div>
        <div>
          <h1>Wearify</h1>
          <p>Inventory & Sales MIS</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {menus.map((menu) => {
          const Icon = menu.icon;
          return (
          <button
            key={menu.key}
            className={`nav-item ${activePage === menu.key ? 'active' : ''}`}
            onClick={() => onNavigate(menu.key)}
          >
            <Icon size={18} strokeWidth={1.8} />
            <span>{menu.label}</span>
          </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="user-chip">
          <div className="avatar">{session.name.charAt(0)}</div>
          <div>
            <strong>{session.name}</strong>
            <span>{session.role === 'admin' ? 'Owner' : 'Kasir'}</span>
          </div>
        </div>
        <Button variant="ghost" className="logout-btn" onClick={onLogout}>Logout</Button>
      </div>
    </aside>
  );
}
