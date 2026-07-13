import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatDate } from '../utils/formatters.js';
import { getProductVariants } from '../utils/inventory.js';

export default function StockOpnamePage({ products, onFinish, history, session, notify }) {
  const [running, setRunning] = useState(false);
  const [physical, setPhysical] = useState({});
  const [note, setNote] = useState('');
  const [detail, setDetail] = useState(null);

  const opnameRows = useMemo(() => products.flatMap(getProductVariants).map((variant) => {
    const physicalStock = physical[variant.id] ?? variant.stock;
    return { ...variant, physicalStock, diff: Number(physicalStock) - Number(variant.stock) };
  }), [products, physical]);

  async function finish() {
    const success = await onFinish({ admin: session.name, note: note.trim(), rows: opnameRows });
    if (!success) return;
    setRunning(false);
    setPhysical({});
    setNote('');
    notify('Stock opname selesai dan stok setiap varian diperbarui.', 'success');
  }

  const columns = [
    { key: 'name', label: 'Produk' },
    { key: 'color', label: 'Warna' },
    { key: 'size', label: 'Ukuran' },
    { key: 'stock', label: 'Stok Sistem' },
    { key: 'physicalStock', label: 'Stok Fisik' },
    { key: 'diff', label: 'Selisih', render: (row) => <strong className={row.diff < 0 ? 'danger-text' : 'success-text'}>{row.diff}</strong> },
  ];

  if (!running) {
    return (
      <div className="card">
        <div className="section-header">
          <div><h3>Stock Opname</h3><p>Periksa stok fisik per warna dan ukuran produk.</p></div>
          <Button onClick={() => setRunning(true)}>Mulai Opname Baru</Button>
        </div>
        <DataTable columns={[
          { key: 'opnameNo', label: 'No. Opname' },
          { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
          { key: 'admin', label: 'Admin' },
          { key: 'note', label: 'Catatan', render: (row) => row.note || '-' },
          { key: 'status', label: 'Status' },
          { key: 'actions', label: 'Aksi', render: (row) => <Button size="sm" variant="secondary" onClick={() => setDetail(row)}>Lihat Detail</Button> },
        ]} data={history} />
        <Modal isOpen={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Stock Opname" size="lg">
          <DataTable columns={columns} data={detail?.rows || []} />
        </Modal>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="section-header"><div><h3>Opname Berjalan</h3><p>Tanggal otomatis: {formatDate(new Date())}</p></div></div>
      <DataTable
        columns={[
          ...columns.slice(0, 4),
          {
            key: 'physicalStock',
            label: 'Input Stok Fisik',
            render: (row) => <input type="number" min="0" value={row.physicalStock} onChange={(event) => setPhysical({ ...physical, [row.id]: event.target.value })} />,
          },
          columns[5],
        ]}
        data={opnameRows}
      />
      <div className="form-stack compact"><label>Catatan<textarea value={note} onChange={(event) => setNote(event.target.value)} /></label></div>
      <div className="page-actions">
        <Button variant="secondary" onClick={() => setRunning(false)}>Batalkan</Button>
        <Button onClick={finish}>Selesaikan Opname</Button>
      </div>
    </div>
  );
}
