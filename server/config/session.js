import { randomUUID } from 'node:crypto';
import './env.js';

export const sessionConfig = {
  cookieName: process.env.SESSION_COOKIE_NAME || 'wearify_session',
  secure: process.env.SESSION_COOKIE_SECURE === 'true',
  sameSite: process.env.SESSION_COOKIE_SAMESITE || 'lax',
  maxAgeMs: Number(process.env.SESSION_MAX_AGE_MS || 1000 * 60 * 60 * 8),
};

const sessions = new Map();

function createSessionId() {
  return randomUUID();
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((part) => part.trim())
      .filter(Boolean)
      .map((part) => {
        const index = part.indexOf('=');
        if (index === -1) return [part, ''];
        return [part.slice(0, index), decodeURIComponent(part.slice(index + 1))];
      }),
  );
}

export function createSession(user) {
  const id = createSessionId();
  const expiresAt = Date.now() + sessionConfig.maxAgeMs;
  sessions.set(id, { user, expiresAt });
  return { id, user, expiresAt };
}

export function getSession(req) {
  const cookies = parseCookies(req.headers.cookie);
  const id = cookies[sessionConfig.cookieName];
  if (!id) return null;

  const session = sessions.get(id);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(id);
    return null;
  }
  return { id, ...session };
}

export function destroySession(req) {
  const session = getSession(req);
  if (session) sessions.delete(session.id);
}

export function setSessionCookie(res, session) {
  res.cookie(sessionConfig.cookieName, session.id, {
    httpOnly: true,
    secure: sessionConfig.secure,
    sameSite: sessionConfig.sameSite,
    maxAge: sessionConfig.maxAgeMs,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(sessionConfig.cookieName, {
    httpOnly: true,
    secure: sessionConfig.secure,
    sameSite: sessionConfig.sameSite,
    path: '/',
  });
}
