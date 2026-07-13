import { getReportRows } from '../models/reports.model.js';

export async function exportReportData(req, res) {
  const { tab = 'sales', startDate, endDate } = req.query;
  if (!startDate || !endDate || startDate > endDate) {
    res.status(400).json({ message: 'Rentang tanggal laporan tidak valid.' });
    return;
  }

  const rows = await getReportRows({ tab, startDate, endDate });
  res.json({ tab, startDate, endDate, rows });
}
