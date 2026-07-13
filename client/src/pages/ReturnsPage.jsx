import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Badge from '../components/ui/Badge.jsx';
import { formatDate, formatRupiah } from '../utils/formatters.js';

export default function ReturnsPage({ role, session, transactions, returns, onReturn, notify }) {
  const [tab, setTab] = useState('new');
  const [invoice, setInvoice] = useState('');
  const [found, setFound] = useState(null);
  const [qtyMap, setQtyMap] = useState({});
  const [reasonMap, setReasonMap] = useState({});
  const [note, setNote] = useState('');

  const visibleReturns = useMemo(() => {
    return role === 'admin' ? returns : returns.filter((item) => item.cashier === session.name);
  }, [returns, role, session.name]);

  function searchInvoice() {
    const trx = transactions.find((item) => item.invoice.toLowerCase() === invoice.trim().toLowerCase());
    if (!trx || trx.status === 'Void') {
      notify('Invoice tidak ditemukan atau sudah VOID.', 'error');
      setFound(null);
      return;
    }
    setFound(trx);
    setQtyMap({});
    setReasonMap({});
  }

  const totalReturn = found ? found.items.reduce((sum, item, index) => {
    const qty = Number(qtyMap[index] || 0);
    return sum + item.price * qty;
  }, 0) : 0;

  async function processReturn() {
    if (!found || totalReturn <= 0) {
      notify('Isi minimal satu qty retur.', 'error');
      return;
    }
    const items = found.items.map((item, index) => ({ ...item, returnQty: Number(qtyMap[index] || 0), reason: reasonMap[index] || 'Permintaan pelanggan' })).filter((item) => item.returnQty > 0);
    const success = await onReturn({ invoice: found.invoice, cashier: session.name, total: totalReturn, items, note: note.trim(), reason: items[0]?.reason || 'Permintaan pelanggan' });
    if (!success) return;
    notify('Retur berhasil diproses.', 'success');
    setFound(null);
    setInvoice('');
    setNote('');
    setTab('history');
  }

  return (
    <div className="card">
      <div className="tabs">
        <button className={tab === 'new' ? 'active' : ''} onClick={() => setTab('new')}>Retur Baru</button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>Riwayat Retur</button>
      </div>

      {tab === 'new' ? (
        <div>
          <div className="toolbar">
            <input placeholder="Cari invoice, contoh INV/2026/06/0001" value={invoice} onChange={(e) => setInvoice(e.target.value)} />
            <Button onClick={searchInvoice}>Cari</Button>
          </div>
          {found && (
            <div className="invoice-panel">
              <div className="invoice-summary">
                <div><span>Invoice</span><strong>{found.invoice}</strong></div>
                <div><span>Tanggal</span><strong>{formatDate(found.date)}</strong></div>
                <div><span>Kasir</span><strong>{found.cashier}</strong></div>
                <div><span>Status</span><Badge variant="success">{found.status}</Badge></div>
              </div>
              <DataTable
                columns={[
                  { key: 'name', label: 'Produk' },
                  { key: 'color', label: 'Warna' },
                  { key: 'size', label: 'Ukuran' },
                  { key: 'qty', label: 'Qty Beli' },
                  { key: 'returnQty', label: 'Qty Retur', render: (row, index) => <input type="number" min="0" max={row.qty} value={qtyMap[index] || 0} onChange={(e) => setQtyMap({ ...qtyMap, [index]: Math.min(Number(e.target.value), row.qty) })} /> },
                  { key: 'reason', label: 'Alasan', render: (row, index) => <select value={reasonMap[index] || 'Permintaan pelanggan'} onChange={(e) => setReasonMap({ ...reasonMap, [index]: e.target.value })}><option>Barang cacat</option><option>Salah kirim</option><option>Permintaan pelanggan</option><option>Lainnya</option></select> },
                  { key: 'subtotal', label: 'Subtotal', render: (row, index) => formatRupiah(row.price * Number(qtyMap[index] || 0)) },
                ]}
                data={found.items}
              />
              <label>Catatan<textarea value={note} onChange={(e) => setNote(e.target.value)} /></label>
              <div className="checkout-total"><span>Total Retur</span><strong>{formatRupiah(totalReturn)}</strong></div>
              <Button onClick={processReturn}>Proses Retur</Button>
            </div>
          )}
        </div>
      ) : (
        <DataTable
          columns={[
            { key: 'returnNo', label: 'No. Retur' },
            { key: 'invoice', label: 'Invoice Asal' },
            { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
            { key: 'cashier', label: 'Kasir' },
            { key: 'total', label: 'Total Retur', render: (row) => formatRupiah(row.total) },
            { key: 'reason', label: 'Alasan' },
            { key: 'note', label: 'Catatan', render: (row) => row.note || '-' },
          ]}
          data={visibleReturns}
        />
      )}
    </div>
  );
}
