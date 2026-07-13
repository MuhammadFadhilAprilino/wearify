import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Button from '../components/ui/Button.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Badge from '../components/ui/Badge.jsx';
import StatCard from '../components/ui/StatCard.jsx';
import { formatDate, formatRupiah } from '../utils/formatters.js';
import {
  aggregateDailySales,
  getLocalDateKey,
  getPeriodStart,
  getTransactionTotal,
  isDateInRange,
} from '../utils/reporting.js';
import { api } from '../services/api.js';

const periods = {
  '7d': { label: '7 Hari', days: 7 },
  '1m': { label: '1 Bulan', days: 30 },
  '3m': { label: '3 Bulan', days: 90 },
};

const paymentColors = {
  Tunai: '#B99A74',
  Transfer: '#1F2330',
  QRIS: '#8A6F55',
};

function SalesCharts({ rows, transactions }) {
  const interval = rows.length > 60 ? 9 : rows.length > 30 ? 4 : rows.length > 14 ? 2 : 0;
  const tooltipFormatter = (value) => [formatRupiah(value), 'Penjualan'];
  const yFormatter = (value) => {
    if (value >= 1000000) return `${value / 1000000} jt`;
    if (value >= 1000) return `${value / 1000} rb`;
    return value;
  };

  const commonAxis = (
    <>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="label" interval={interval} tick={{ fontSize: 11 }} />
      <YAxis tickFormatter={yFormatter} tick={{ fontSize: 11 }} width={56} />
      <Tooltip formatter={tooltipFormatter} labelFormatter={(_, payload) => payload?.[0]?.payload?.date || ''} />
    </>
  );
  const paymentRows = ['Tunai', 'Transfer', 'QRIS'].map((name) => ({
    name,
    value: transactions.filter((transaction) => transaction.paymentMethod === name).length,
  })).filter((item) => item.value > 0);
  const paymentTotal = paymentRows.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="report-chart-grid">
      <div className="card-soft report-chart">
        <h3>Bar Chart Penjualan Harian</h3>
        <p>Sumbu Y: harga penjualan. Sumbu X: tanggal.</p>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={rows}>
            {commonAxis}
            <Bar dataKey="total" fill="#B99A74" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="card-soft report-chart">
        <h3>Pie Chart Metode Pembayaran</h3>
        <p>Persentase dihitung dari jumlah transaksi selesai pada rentang tanggal.</p>
        {paymentRows.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={paymentRows}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="45%"
                outerRadius={92}
                label={({ name, value }) => `${name} ${Math.round((value / paymentTotal) * 100)}%`}
              >
                {paymentRows.map((item) => <Cell key={item.name} fill={paymentColors[item.name]} />)}
              </Pie>
              <Tooltip formatter={(value) => [`${value} transaksi`, 'Penggunaan']} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="chart-empty">Belum ada transaksi selesai pada periode ini.</div>
        )}
      </div>
    </div>
  );
}

export default function ReportsPage({ transactions, returns, notify }) {
  const today = getLocalDateKey();
  const [tab, setTab] = useState('sales');
  const [period, setPeriod] = useState('7d');
  const [draftRange, setDraftRange] = useState({
    startDate: getPeriodStart(today, periods['7d'].days),
    endDate: today,
  });
  const [range, setRange] = useState(draftRange);

  const filteredTransactions = useMemo(
    () => transactions.filter((trx) => isDateInRange(trx.date, range.startDate, range.endDate)),
    [transactions, range],
  );
  const completed = filteredTransactions.filter((trx) => trx.status === 'Selesai');
  const filteredReturns = useMemo(
    () => returns.filter((item) => isDateInRange(item.date, range.startDate, range.endDate)),
    [returns, range],
  );
  const totalSales = completed.reduce((sum, trx) => sum + getTransactionTotal(trx), 0);
  const average = completed.length ? totalSales / completed.length : 0;
  const totalReturns = filteredReturns.reduce((sum, item) => sum + item.total, 0);
  const chartRows = useMemo(
    () => aggregateDailySales(completed, range.startDate, range.endDate),
    [completed, range],
  );

  function applyRange() {
    if (!draftRange.startDate || !draftRange.endDate || draftRange.startDate > draftRange.endDate) {
      notify('Rentang tanggal laporan tidak valid.', 'error');
      return;
    }
    setRange(draftRange);
    setPeriod('');
  }

  function selectPeriod(key) {
    const nextRange = {
      startDate: getPeriodStart(today, periods[key].days),
      endDate: today,
    };
    setPeriod(key);
    setDraftRange(nextRange);
    setRange(nextRange);
  }

  async function exportExcel() {
    try {
      const result = await api.exportReportData({ tab, startDate: range.startDate, endDate: range.endDate });
      const rows = result.rows.map((row) => tab === 'sales' ? {
        Invoice: row.invoice,
        Tanggal: formatDate(row.date),
        Kasir: row.cashier,
        'Metode Bayar': row.paymentMethod,
        Status: row.status,
        'Jumlah Item': row.itemCount,
        Total: row.total,
      } : {
        'No. Retur': row.returnNo,
        'Invoice Asal': row.invoice,
        Tanggal: formatDate(row.date),
        Kasir: row.cashier,
        'Total Retur': row.total,
        Alasan: row.reason,
        Catatan: row.note,
      });

      if (!rows.length) {
        notify('Tidak ada data untuk diexport pada rentang ini.', 'warning');
        return;
      }

      const XLSX = await import('xlsx');
      const worksheet = XLSX.utils.json_to_sheet(rows);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, tab === 'sales' ? 'Penjualan' : 'Retur');
      XLSX.writeFile(workbook, `wearify-${tab}-${range.startDate}-${range.endDate}.xlsx`);
      notify('Laporan Excel berhasil diexport.', 'success');
    } catch (error) {
      notify(error.message || 'Export Excel gagal.', 'error');
    }
  }

  return (
    <div className="card">
      <div className="tabs">
        <button className={tab === 'sales' ? 'active' : ''} onClick={() => setTab('sales')}>Laporan Penjualan</button>
        <button className={tab === 'returns' ? 'active' : ''} onClick={() => setTab('returns')}>Laporan Retur</button>
      </div>
      <div className="toolbar report-toolbar">
        <input
          type="date"
          value={draftRange.startDate}
          max={draftRange.endDate}
          onChange={(e) => setDraftRange({ ...draftRange, startDate: e.target.value })}
        />
        <input
          type="date"
          value={draftRange.endDate}
          min={draftRange.startDate}
          onChange={(e) => setDraftRange({ ...draftRange, endDate: e.target.value })}
        />
        <Button variant="secondary" onClick={applyRange}>Terapkan</Button>
        <div className="chart-period-selector">
          {Object.entries(periods).map(([key, option]) => (
            <button key={key} type="button" className={period === key ? 'active' : ''} onClick={() => selectPeriod(key)}>
              {option.label}
            </button>
          ))}
        </div>
        <Button className="toolbar-right" onClick={exportExcel}>Export Excel</Button>
      </div>
      <p className="report-range-label">
        Menampilkan data {formatDate(range.startDate)} sampai {formatDate(range.endDate)}.
      </p>
      {tab === 'sales' ? (
        <>
          <div className="stat-grid three">
            <StatCard label="Total Pendapatan" value={formatRupiah(totalSales)} icon="Rp" />
            <StatCard label="Jumlah Transaksi" value={completed.length} icon="#" />
            <StatCard label="Rata-rata / Transaksi" value={formatRupiah(average)} icon="Avg" />
          </div>
          <SalesCharts rows={chartRows} transactions={completed} />
          <DataTable
            columns={[
              { key: 'invoice', label: 'Invoice' },
              { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
              { key: 'cashier', label: 'Kasir' },
              { key: 'total', label: 'Total', render: (row) => formatRupiah(getTransactionTotal(row)) },
              { key: 'paymentMethod', label: 'Metode Bayar' },
              { key: 'status', label: 'Status', render: (row) => <Badge variant={row.status === 'Void' ? 'danger' : row.status === 'Retur' ? 'warning' : 'success'}>{row.status}</Badge> },
            ]}
            data={filteredTransactions}
            emptyMessage="Tidak ada transaksi pada rentang tanggal ini."
          />
        </>
      ) : (
        <>
          <div className="stat-grid three">
            <StatCard label="Total Nilai Retur" value={formatRupiah(totalReturns)} icon="Retur" />
            <StatCard label="Jumlah Retur" value={filteredReturns.length} icon="#" />
            <StatCard
              label="Rasio Retur"
              value={totalSales ? `${((totalReturns / totalSales) * 100).toFixed(1)}%` : '0%'}
              icon="%"
            />
          </div>
          <DataTable
            columns={[
              { key: 'returnNo', label: 'No. Retur' },
              { key: 'invoice', label: 'Invoice Asal' },
              { key: 'date', label: 'Tanggal', render: (row) => formatDate(row.date) },
              { key: 'total', label: 'Total Retur', render: (row) => formatRupiah(row.total) },
              { key: 'reason', label: 'Alasan' },
            ]}
            data={filteredReturns}
            emptyMessage="Tidak ada retur pada rentang tanggal ini."
          />
        </>
      )}
    </div>
  );
}
