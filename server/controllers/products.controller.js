import { saveProduct, toggleProduct } from '../models/product.model.js';

export async function createOrUpdateProduct(req, res) {
  res.json({ products: await saveProduct(req.body) });
}

export async function toggleProductStatus(req, res) {
  res.json({ products: await toggleProduct(req.params.id) });
}
