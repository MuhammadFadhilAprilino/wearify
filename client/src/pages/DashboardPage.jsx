import { useState } from 'react';
import StatCard from '../components/ui/StatCard.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import Badge from '../components/ui/Badge.jsx';
import { formatRupiah, formatTime } from '../utils/formatters.js';
import {
  addDays,
  aggregateDailySales,
  getLocalDateKey,
  getPeriodStart,
  getTransactionTotal,
  isDateInRange,
} from '../utils/reporting.js';
import { getProductVariants } from '../utils/inventory.js';
import { AlertTriangle, BadgeDollarSign, ReceiptText, RotateCcw } from 'lucide-react';
import AppIcon from '../components/ui/AppIcon.jsx';

const chartPeriods = {
  '7d': { label: '7 Hari', title: '7 Hari Terakhir', days: 7 },
  '1m': { label: '1 Bulan', title: '1 Bulan Terakhir', days: 30 },
  '3m': { label: '3 Bulan', title: '3 Bulan Terakhir', days: 90 },
};

function MiniLineChart({ transactions }) {
  const [period, setPeriod] = useState('7d');
  const endDate = getLocalDateKey();
  const startDate = getPeriodStart(endDate, chartPeriods[period].days);
  const data = aggregateDailySales(
    transactions.filter((transaction) => transaction.status === 'Selesai'),
    startDate,
    endDate,
  );
  const width = 700;
  const height = 270;
  const margin = { top: 12, right: 14, bottom: 38, left: 52 };
  const plotWidth = width - margin.left - margin.right;
  const plotHeight = height - margin.top - margin.bottom;
  const rawMax = Math.max(...data.map((item) => item.total), 1);
  const tickStep = Math.max(Math.ceil(rawMax / 4 / 100000) * 100000, 100000);
  const chartMax = tickStep * 4;
  const yTicks = Array.from({ length: 5 }, (_, index) => index * tickStep);
  const periodTotal = data.reduce((sum, item) => sum + item.total, 0);
  const points = data.map((item, index) => {
    const x = margin.left + (index / (data.length - 1)) * plotWidth;
    const y = margin.top + plotHeight - (item.total / chartMax) * plotHeight;
    return `${x},${y}`;
  });
  const formatMillion = (value) => value === 0 ? '0' : `${value / 1000000} jt`;

  return (
    <div className="chart-card card">
      <div className="section-header">
        <div>
          <h3>Grafik Penjualan {chartPeriods[period].title}</h3>
          <p>Total periode: <strong>{formatRupiah(periodTotal)}</strong></p>
        </div>
        <div className="chart-period-selector" aria-label="Pilih periode grafik">
          {Object.entries(chartPeriods).map(([key, option]) => (
            <button
              key={key}
              type="button"
              className={period === key ? 'active' : ''}
              aria-pressed={period === key}
              onClick={() => setPeriod(key)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="line-chart" role="img" aria-label="Grafik penjualan">
        {yTicks.map((tick) => {
          const y = margin.top + plotHeight - (tick / chartMax) * plotHeight;
          return (
            <g key={tick}>
              <line className="chart-grid-line" x1={margin.left} y1={y} x2={width - margin.right} y2={y} />
              <text className="chart-axis-label" x={margin.left - 10} y={y + 4} textAnchor="end">
                {formatMillion(tick)}
              </text>
            </g>
          );
        })}
        {data.map((item, index) => {
          const x = margin.left + (index / (data.length - 1)) * plotWidth;
          return (
            <g key={`axis-${item.label}`}>
              <line className="chart-grid-line vertical" x1={x} y1={margin.top} x2={x} y2={margin.top + plotHeight} />
              <text className="chart-axis-label" x={x} y={height - 12} textAnchor="middle">
                {data.length > 60
                  ? (index % 10 === 0 ? item.label : '')
                  : data.length > 30
                    ? (index % 5 === 0 ? item.label : '')
                    : data.length > 10 && index % 2 !== 0 ? '' : item.label}
              </text>
            </g>
          );
        })}
        <polyline className="chart-sales-line" points={points.join(' ')} fill="none" />
        {data.map((item, index) => {
          const [x, y] = points[index].split(',');
          return (
            <circle className="chart-sales-point" key={item.label} cx={x} cy={y} r="3">
              <title>{item.label}: {formatRupiah(item.total)}</title>
            </circle>
          );
        })}
      </svg>
    </div>
  );
}

export default function DashboardPage({ role, products, transactions, returns, activities, settings, session, onNavigate }) {
  const visibleTransactions = role === 'kasir'
    ? transactions.filter((trx) => trx.cashier === session.name)
    : transactions;
  const today = getLocalDateKey();
  const yesterday = addDays(today, -1);
  const completed = visibleTransactions.filter((trx) => trx.status === 'Selesai');
  const todayTransactions = completed.filter((trx) => isDateInRange(trx.date, today, today));
  const yesterdayTransactions = completed.filter((trx) => isDateInRange(trx.date, yesterday, yesterday));
  const totalSales = todayTransactions.reduce((sum, trx) => sum + getTransactionTotal(trx), 0);
  const yesterdaySales = yesterdayTransactions.reduce((sum, trx) => sum + getTransactionTotal(trx), 0);
  const salesChange = yesterdaySales === 0
    ? (totalSales > 0 ? 100 : 0)
    : ((totalSales - yesterdaySales) / yesterdaySales) * 100;
  const transactionChange = todayTransactions.length - yesterdayTransactions.length;
  const totalReturns = returns
    .filter((item) => (role === 'admin' || item.cashier === session.name) && isDateInRange(item.date, today, today))
    .reduce((sum, item) => sum + item.total, 0);
  const lowStock = products.flatMap(getProductVariants).filter((variant) => variant.stock <= variant.minStock);
  const bestSellerThreshold = Math.max(0, Number(settings?.bestSellerThreshold || 0));
  const bestProducts = [...products]
    .filter((product) => Number(product.sold || 0) >= bestSellerThreshold)
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 5);
  const salesDelta = `${salesChange >= 0 ? '+' : ''}${Math.round(salesChange)}% dari kemarin`;
  const transactionDelta = `${transactionChange >= 0 ? '+' : ''}${transactionChange} transaksi dari kemarin`;

  const transactionColumns = [
    { key: 'invoice', label: 'Invoice' },
    { key: 'date', label: 'Waktu', render: (row) => formatTime(row.date) },
    { key: 'total', label: 'Total', render: (row) => formatRupiah(row.items.reduce((sum, item) => sum + item.price * item.qty, 0)) },
    { key: 'status', label: 'Status', render: (row) => <Badge variant={row.status === 'Void' ? 'danger' : row.status === 'Retur' ? 'warning' : 'success'}>{row.status}</Badge> },
  ];

  return (
    <div className="dashboard-grid">
      <div className={`stat-grid ${role === 'kasir' ? 'three' : ''}`}>
        <StatCard
          label="Total Penjualan Hari Ini"
          value={formatRupiah(totalSales)}
          delta={salesDelta}
          deltaType={salesChange > 0 ? 'positive' : salesChange < 0 ? 'negative' : 'neutral'}
          icon={<BadgeDollarSign size={20} />}
        />
        <StatCard
          label="Jumlah Transaksi Hari Ini"
          value={todayTransactions.length}
          delta={transactionDelta}
          deltaType={transactionChange > 0 ? 'positive' : transactionChange < 0 ? 'negative' : 'neutral'}
          icon={<ReceiptText size={20} />}
        />
        {role === 'admin' && (
          <StatCard label="Varian Hampir Habis" value={lowStock.length} delta="Perlu restock" deltaType="warning" icon={<AlertTriangle size={20} />} actionLabel="Lihat detail" onAction={() => onNavigate('products')} />
        )}
        <StatCard label="Total Retur" value={formatRupiah(totalReturns)} delta="Hari ini" deltaType="neutral" icon={<RotateCcw size={20} />} />
      </div>

      <div className="content-two-col">
        <MiniLineChart transactions={visibleTransactions} />
        <div className="card">
          <div className="section-header">
            <div>
              <h3>Produk Terlaris</h3>
              <p>Produk dengan minimal {bestSellerThreshold} pcs terjual.</p>
            </div>
          </div>
          <div className="best-list">
            {bestProducts.length === 0 ? (
              <div className="empty-state">Belum ada produk yang mencapai threshold terlaris.</div>
            ) : bestProducts.map((product) => (
              <div className="best-item" key={product.id}>
                {product.image
                  ? <img className="product-image-thumb" src={product.image} alt={product.name} />
                  : <div className="product-thumb">Produk</div>}
                <div>
                  <strong>{product.name}</strong>
                  <span>{product.category}</span>
                </div>
                <b>{product.sold} pcs</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="content-two-col">
        <div className="card">
          <div className="section-header">
            <div>
              <h3>{role === 'admin' ? 'Produk Hampir Habis' : 'Transaksi Terakhir'}</h3>
              <p>{role === 'admin' ? 'Stok berada di bawah batas minimum.' : '5 transaksi terakhir kasir ini.'}</p>
            </div>
          </div>
          {role === 'admin' ? (
            <DataTable
              columns={[
                { key: 'name', label: 'Nama Produk' },
                { key: 'color', label: 'Warna' },
                { key: 'size', label: 'Ukuran' },
                { key: 'stock', label: 'Stok' },
                { key: 'minStock', label: 'Minimum' },
              ]}
              data={lowStock.map((product) => ({ ...product, __danger: true }))}
            />
          ) : (
            <DataTable columns={transactionColumns} data={visibleTransactions.slice(0, 5)} />
          )}
        </div>
        <div className="card">
          <div className="section-header">
            <div>
              <h3>Aktivitas Terbaru</h3>
              <p>Ringkasan aktivitas sistem.</p>
            </div>
          </div>
          <div className="activity-list">
            {activities.map((activity) => (
              <div className="activity-item" key={activity.id}>
                <span><AppIcon name={activity.icon} /></span>
                <div>
                  <strong>{activity.text}</strong>
                  <small>{activity.time}</small>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
