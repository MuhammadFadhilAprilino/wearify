import { getSession } from '../config/session.js';

export function requireAuth(req, res, next) {
  const session = getSession(req);
  if (!session) {
    res.status(401).json({ message: 'Sesi tidak valid. Silakan login ulang.' });
    return;
  }
  req.session = session;
  req.user = session.user;
  next();
}
