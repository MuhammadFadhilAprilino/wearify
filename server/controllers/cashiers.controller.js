import { saveCashier } from '../models/user.model.js';

export async function createOrUpdateCashier(req, res) {
  res.json({ cashiers: await saveCashier(req.body) });
}
