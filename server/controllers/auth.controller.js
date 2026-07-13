import { getBootstrapData } from '../models/bootstrap.model.js';
import { loginAdmin, loginCashier } from '../models/user.model.js';
import {
  clearSessionCookie,
  createSession,
  destroySession,
  getSession,
  setSessionCookie,
} from '../config/session.js';

export async function adminLogin(req, res) {
  const user = await loginAdmin(req.body);
  if (!user) {
    res.status(401).json({ message: 'Email atau password owner tidak sesuai.' });
    return;
  }
  const session = createSession(user);
  setSessionCookie(res, session);
  res.json({ session: session.user, data: await getBootstrapData() });
}

export async function cashierLogin(req, res) {
  const user = await loginCashier(req.body);
  if (!user) {
    res.status(401).json({ message: 'Kasir tidak aktif atau PIN tidak sesuai.' });
    return;
  }
  const session = createSession(user);
  setSessionCookie(res, session);
  res.json({ session: session.user, data: await getBootstrapData() });
}

export async function me(req, res) {
  const session = getSession(req);
  res.json({ session: session?.user || null });
}

export async function logout(req, res) {
  destroySession(req);
  clearSessionCookie(res);
  res.json({ ok: true });
}
