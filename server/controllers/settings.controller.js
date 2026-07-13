import { saveSettings } from '../models/settings.model.js';

export async function updateSettings(req, res) {
  res.json({ settings: await saveSettings(req.body) });
}
