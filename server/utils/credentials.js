import { pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto';

const HASH_PREFIX = 'pbkdf2';
const ITERATIONS = 120_000;
const KEY_LENGTH = 32;
const DIGEST = 'sha256';

export function hashSecret(secret) {
  const salt = randomBytes(16).toString('base64url');
  const hash = pbkdf2Sync(String(secret), salt, ITERATIONS, KEY_LENGTH, DIGEST).toString('base64url');
  return `${HASH_PREFIX}$${ITERATIONS}$${salt}$${hash}`;
}

export function isHashedSecret(value) {
  return typeof value === 'string' && value.startsWith(`${HASH_PREFIX}$`);
}

export function verifySecret(secret, stored) {
  if (!stored) return false;

  if (!isHashedSecret(stored)) {
    return String(secret) === String(stored);
  }

  const [, iterations, salt, expectedHash] = stored.split('$');
  if (!iterations || !salt || !expectedHash) return false;

  const actual = pbkdf2Sync(String(secret), salt, Number(iterations), KEY_LENGTH, DIGEST);
  const expected = Buffer.from(expectedHash, 'base64url');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
