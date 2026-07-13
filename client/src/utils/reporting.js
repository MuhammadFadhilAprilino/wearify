export function getLocalDateKey(value = new Date()) {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);

  const date = new Date(value);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateKey) {
  const [year, month, day] = dateKey.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function addDays(dateKey, amount) {
  const date = parseLocalDate(dateKey);
  date.setDate(date.getDate() + amount);
  return getLocalDateKey(date);
}

export function getPeriodStart(endDate, days) {
  return addDays(endDate, -(days - 1));
}

export function isDateInRange(value, startDate, endDate) {
  const dateKey = getLocalDateKey(value);
  return (!startDate || dateKey >= startDate) && (!endDate || dateKey <= endDate);
}

export function getTransactionTotal(transaction) {
  return transaction.items.reduce((sum, item) => sum + item.price * item.qty, 0);
}

export function aggregateDailySales(transactions, startDate, endDate) {
  const totals = transactions.reduce((result, transaction) => {
    const dateKey = getLocalDateKey(transaction.date);
    result[dateKey] = (result[dateKey] || 0) + getTransactionTotal(transaction);
    return result;
  }, {});

  const rows = [];
  for (let dateKey = startDate; dateKey <= endDate; dateKey = addDays(dateKey, 1)) {
    rows.push({
      date: dateKey,
      label: new Intl.DateTimeFormat('id-ID', {
        day: '2-digit',
        month: 'short',
      }).format(parseLocalDate(dateKey)),
      total: totals[dateKey] || 0,
    });
  }
  return rows;
}
