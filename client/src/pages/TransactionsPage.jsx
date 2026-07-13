import { useMemo, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Badge from '../components/ui/Badge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Modal from '../components/ui/Modal.jsx';
import { formatDate, formatRupiah, formatTime } from '../utils/formatters.js';

export default function TransactionsPage({ role, session, cashiers = [], transactions, returns }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('Semua');
  const [cashierFilter, setCashierFilter] = useState('Semua');
  const [dateFilter, setDateFilter] = useState('');
  const [detail, setDetail] = useState(null);

  const returnInvoices = useMemo(() => new Set(returns.map((item) => item.invoice)), [returns]);

  function getDisplayStatus(transaction) {
    if (transaction.status === 'Void') return 'Void';
    return returnInvoices.has(transaction.invoice) ? 'Retur' : transaction.status;
  }

  const cashierOptions = useMemo(() => {
    const options = new Map();
    cashiers.forEach((cashier) => {
      options.set(String(cashier.id), { id: String(cashier.id), name: cashier.name });
    });
    transactions.forEach((trx) => {
      if (!trx.cashier) return;
      const key = trx.cashierId ? String(trx.cashierId) : `name:${trx.cashier}`;
      if (!options.has(key)) options.set(key, { id: key, name: trx.cashier });
    });
    return [...options.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [cashiers, transactions]);

  const filtered = useMemo(() => transactions.filter((trx) => {
    const sessionCashierId = session.cashierId ? String(session.cashierId) : '';
    const trxCashierId = trx.cashierId ? String(trx.cashierId) : '';
    const selectedCashier = cashierOptions.find((cashier) => cashier.id === cashierFilter);
    const matchRole = role === 'admin'
      || (sessionCashierId && trxCashierId === sessionCashierId)
      || trx.cashier === session.name;
    const matchCashier = cashierFilter === 'Semua'
      || (trxCashierId && trxCashierId === cashierFilter)
      || trx.cashier === selectedCashier?.name;
    const matchSearch = trx.invoice.toLowerCase().includes(search.toLowerCase());
    const matchDate = !dateFilter || String(trx.date).slice(0, 10) === dateFilter;
    const matchStatus = status === 'Semua' || getDisplayStatus(trx) === status;
    return matchRole && matchCashier && matchSearch && matchDate && matchStatus;
  }), [transactions, role, session.cashierId, session.name, cashierOptions, cashierFilter, search, dateFilter, status, returnInvoices]);

  return (
    <>
      <div className="card">
        <div className="toolbar">
          <input placeholder="Cari invoice" value={search} onChange={(e) => setSearch(e.target.value)} />
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          {role === 'admin' && (
            <select value={cashierFilter} onChange={(e) => setCashierFilter(e.target.value)}>
              <option value="Semua">Semua Kasir</option>
              {cashierOptions.map((cashier) => (
                <option key={cashier.id} value={cashier.id}>{cashier.name}</option>
              ))}
            </select>
          )}
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option>Semua</option>
            <option>Selesai</option>
            <option>Retur</option>
            <option>Void</option>
          </select>
        </div>
        <DataTable
          columns={[
            { key: 'invoice', label: 'Invoice' },
            { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
            { key: 'time', label: 'Waktu', render: (row) => formatTime(row.date) },
            { key: 'cashier', label: 'Kasir' },
            { key: 'total', label: 'Total', render: (row) => formatRupiah(row.items.reduce((sum, item) => sum + item.price * item.qty, 0)) },
            { key: 'paymentMethod', label: 'Metode Bayar' },
            { key: 'status', label: 'Status', render: (row) => {
              const displayStatus = getDisplayStatus(row);
              return <Badge variant={displayStatus === 'Void' ? 'danger' : displayStatus === 'Retur' ? 'warning' : 'success'}>{displayStatus}</Badge>;
            } },
            { key: 'actions', label: 'Aksi', render: (row) => <Button variant="secondary" size="sm" onClick={() => setDetail(row)}>Lihat Detail</Button> },
          ]}
          data={filtered}
        />
      </div>
      <Modal isOpen={Boolean(detail)} onClose={() => setDetail(null)} title="Detail Transaksi" size="lg">
        {detail && (
          <div className="invoice-panel no-padding">
            <div className="invoice-summary">
              <div><span>Invoice</span><strong>{detail.invoice}</strong></div>
              <div><span>Tanggal</span><strong>{formatDate(detail.date)}</strong></div>
              <div><span>Kasir</span><strong>{detail.cashier}</strong></div>
              <div><span>Metode</span><strong>{detail.paymentMethod}</strong></div>
              <div><span>Status</span><Badge variant={getDisplayStatus(detail) === 'Void' ? 'danger' : getDisplayStatus(detail) === 'Retur' ? 'warning' : 'success'}>{getDisplayStatus(detail)}</Badge></div>
            </div>
            <DataTable
              columns={[
                { key: 'name', label: 'Produk' },
                { key: 'price', label: 'Harga Satuan', render: (row) => formatRupiah(row.price) },
                { key: 'qty', label: 'Qty' },
                { key: 'subtotal', label: 'Subtotal', render: (row) => formatRupiah(row.price * row.qty) },
              ]}
              data={detail.items}
            />
            <div className="checkout-total"><span>Total</span><strong>{formatRupiah(detail.items.reduce((sum, item) => sum + item.price * item.qty, 0))}</strong></div>
            {returns.some((item) => item.invoice === detail.invoice) && <p className="warning-box">Transaksi ini memiliki data retur.</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
