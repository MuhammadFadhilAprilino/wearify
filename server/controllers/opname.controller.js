import { finishOpname } from '../models/opname.model.js';

export async function completeOpname(req, res) {
  res.json(await finishOpname(req.body));
}
