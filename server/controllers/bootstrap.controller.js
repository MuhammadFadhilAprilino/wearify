import { getBootstrapData } from '../models/bootstrap.model.js';

export async function health(_req, res) {
  res.json({ ok: true, service: 'wearify-api' });
}

export async function bootstrap(_req, res) {
  res.json(await getBootstrapData());
}
