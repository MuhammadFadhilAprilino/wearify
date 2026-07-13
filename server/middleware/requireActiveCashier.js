import { isCashierActive } from '../models/user.model.js';

export async function requireActiveCashier(req, res, next) {
  if (req.user?.role === 'admin') {
    next();
    return;
  }
  if (req.user?.role !== 'kasir' || !req.user?.active || !(await isCashierActive(req.user.cashierId))) {
    res.status(403).json({ message: 'Akses hanya untuk owner/admin atau kasir aktif.' });
    return;
  }
  next();
}
