import { createHmac, randomBytes } from 'crypto';

/**
 * Hash an IP address using HMAC-SHA256 so it is never stored in plain text.
 * The salt is intentionally constant — changing it would invalidate all stored hashes.
 */
export function hashIp(ip: string): string {
  return createHmac('sha256', 'ip-hash-salt').update(ip).digest('hex');
}

/**
 * Generate a cryptographically random hex token.
 * @param bytes Number of random bytes — output length will be bytes × 2 hex chars.
 *              Default 16 → 32-char hex string.
 */
export function generateToken(bytes = 16): string {
  return randomBytes(bytes).toString('hex');
}

/**
 * Create an HMAC-SHA256 signature for `value` using `secret`.
 * Returns a lowercase hex digest.
 */
export function signValue(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('hex');
}

/**
 * Verify that `signature` is a valid HMAC-SHA256 of `value` under `secret`.
 * Uses a constant-time comparison to prevent timing attacks.
 */
export function verifySignedValue(
  value: string,
  signature: string,
  secret: string
): boolean {
  const expected = signValue(value, secret);
  // Both must be the same length; early-exit would reveal length information
  if (expected.length !== signature.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    // noUncheckedIndexedAccess: charCodeAt returns number, never undefined
    diff |= (expected.charCodeAt(i) as number) ^ (signature.charCodeAt(i) as number);
  }
  return diff === 0;
}
