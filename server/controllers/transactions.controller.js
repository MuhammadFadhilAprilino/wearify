import { checkout, voidTransaction } from '../models/transaction.model.js';

export async function createTransaction(req, res) {
  res.json(await checkout({
    ...req.body,
    cashierId: req.user?.cashierId || req.body.cashierId || null,
    cashier: req.user?.role === 'kasir' ? req.user.name : req.body.cashier,
  }));
}

export async function voidTransactionById(req, res) {
  res.json(await voidTransaction(req.params.id, req.body.reason, req.body.actor));
}
