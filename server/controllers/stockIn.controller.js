import { saveStockIn } from '../models/stockIn.model.js';

export async function createStockIn(req, res) {
  res.json(await saveStockIn(req.body));
}
