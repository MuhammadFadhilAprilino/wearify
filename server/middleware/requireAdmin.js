export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    res.status(403).json({ message: 'Akses hanya untuk owner/admin.' });
    return;
  }
  next();
}
