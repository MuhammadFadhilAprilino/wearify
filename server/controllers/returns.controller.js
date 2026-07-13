import { processReturn } from '../models/return.model.js';

export async function createReturn(req, res) {
  res.json(await processReturn(req.body));
}
