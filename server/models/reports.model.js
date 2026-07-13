import { getReturns } from './return.model.js';
import { getTransactions } from './transaction.model.js';

function inRange(value, startDate, endDate) {
  const date = new Date(value);
  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T23:59:59`);
  return date >= start && date <= end;
}

function transactionTotal(transaction) {
  return (transaction.items || []).reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
}

export async function getReportRows({ tab, startDate, endDate }) {
  if (tab === 'returns') {
    const rows = await getReturns();
    return rows
      .filter((row) => inRange(row.date, startDate, endDate))
      .map((row) => ({
        returnNo: row.returnNo,
        invoice: row.invoice,
        date: row.date,
        cashier: row.cashier,
        total: row.total,
        reason: row.reason,
        note: row.note,
      }));
  }

  const rows = await getTransactions();
  return rows
    .filter((row) => inRange(row.date, startDate, endDate))
    .map((row) => ({
      invoice: row.invoice,
      date: row.date,
      cashier: row.cashier,
      paymentMethod: row.paymentMethod,
      status: row.status,
      total: transactionTotal(row),
      itemCount: (row.items || []).reduce((sum, item) => sum + Number(item.qty), 0),
    }));
}
