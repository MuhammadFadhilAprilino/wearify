import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import { formatDate, formatRupiah } from '../utils/formatters.js';

export default function VoidPage({ transactions, returns, onVoid, notify }) {
  const [invoice, setInvoice] = useState('');
  const [trx, setTrx] = useState(null);
  const [reason, setReason] = useState('Kesalahan input transaksi');
  const [confirm, setConfirm] = useState(false);

  function search() {
    const result = transactions.find((item) => item.invoice.toLowerCase() === invoice.trim().toLowerCase());
    if (!result) {
      notify('Invoice tidak ditemukan.', 'error');
      setTrx(null);
      return;
    }
    setTrx(result);
  }

  const hasReturn = trx && returns.some((item) => item.invoice === trx.invoice);
  const total = trx ? trx.items.reduce((sum, item) => sum + item.price * item.qty, 0) : 0;

  return (
    <>
      <div className="card">
        <div className="toolbar">
          <input placeholder="Cari invoice untuk void" value={invoice} onChange={(e) => setInvoice(e.target.value)} />
          <Button onClick={search}>Cari</Button>
        </div>
        {trx && (
          <div className="invoice-panel">
            <div className="invoice-summary">
              <div><span>Invoice</span><strong>{trx.invoice}</strong></div>
              <div><span>Tanggal</span><strong>{formatDate(trx.date)}</strong></div>
              <div><span>Kasir</span><strong>{trx.cashier}</strong></div>
              <div><span>Total</span><strong>{formatRupiah(total)}</strong></div>
              <div><span>Status</span><Badge variant={trx.status === 'Void' ? 'danger' : trx.status === 'Retur' ? 'warning' : 'success'}>{trx.status}</Badge></div>
            </div>
            <DataTable
              columns={[
                { key: 'name', label: 'Produk' },
                { key: 'color', label: 'Warna' },
                { key: 'size', label: 'Ukuran' },
                { key: 'price', label: 'Harga', render: (row) => formatRupiah(row.price) },
                { key: 'qty', label: 'Qty' },
                { key: 'subtotal', label: 'Subtotal', render: (row) => formatRupiah(row.price * row.qty) },
              ]}
              data={trx.items}
            />
            {trx.status === 'Void' ? (
              <p className="warning-box">Transaksi ini sudah di-void. Tombol void tidak tersedia.</p>
            ) : hasReturn ? (
              <p className="warning-box">Transaksi ini memiliki retur aktif, sehingga tidak bisa di-void.</p>
            ) : (
              <div className="form-stack compact">
                <label>Alasan Void
                  <select value={reason} onChange={(e) => setReason(e.target.value)}>
                    <option>Kesalahan input transaksi</option>
                    <option>Pembayaran dibatalkan</option>
                    <option>Permintaan pelanggan</option>
                    <option>Lainnya</option>
                  </select>
                </label>
                <Button variant="danger" onClick={() => setConfirm(true)}>Void Transaksi</Button>
              </div>
            )}
          </div>
        )}
      </div>
      <ConfirmDialog
        isOpen={confirm}
        onCancel={() => setConfirm(false)}
        title="Void transaksi?"
        description={`Anda yakin ingin membatalkan transaksi ${trx?.invoice}? Stok akan dikembalikan.`}
        confirmLabel="Ya, void transaksi"
        onConfirm={async () => {
          const success = await onVoid(trx.id, reason);
          if (!success) return;
          setConfirm(false);
          notify('Transaksi berhasil di-void.', 'success');
        }}
      />
    </>
  );
}
