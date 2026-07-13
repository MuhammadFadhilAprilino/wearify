import { Inbox } from 'lucide-react';

export default function DataTable({ columns, data, emptyMessage = 'Data belum tersedia.', loading = false }) {
  if (loading) {
    return (
      <div className="table-card">
        {[1, 2, 3, 4].map((row) => (
          <div className="skeleton-row" key={row} />
        ))}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 ? (
            <tr>
              <td colSpan={columns.length}>
                <div className="empty-state">
                  <Inbox size={28} strokeWidth={1.6} />
                  <p>{emptyMessage}</p>
                </div>
              </td>
            </tr>
          ) : (
            data.map((row, index) => (
              <tr key={row.id || row.invoice || row.name || index} className={row.__danger ? 'danger-row' : ''}>
                {columns.map((column) => (
                  <td key={column.key} data-label={column.label}>{column.render ? column.render(row, index) : row[column.key]}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
