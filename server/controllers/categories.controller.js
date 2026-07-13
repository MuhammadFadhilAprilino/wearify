import { saveCategory, toggleCategory } from '../models/category.model.js';

export async function createOrUpdateCategory(req, res) {
  res.json(await saveCategory(req.body));
}

export async function toggleCategoryStatus(req, res) {
  res.json(await toggleCategory(req.params.id));
}
