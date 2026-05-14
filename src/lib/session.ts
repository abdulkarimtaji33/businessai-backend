import { createHmac, timingSafeEqual } from 'crypto';

// Cookie format:  s.{sessionId}.{hmac_hex}
// The leading "s." prefix makes it easy to detect our own cookies even if the
// cookie jar contains others with similar names.

const PREFIX = 's';
const SEP = '.';

function sign(sessionId: string, secret: string): string {
  return createHmac('sha256', secret).update(sessionId).digest('hex');
}

/**
 * Create a signed cookie value: `s.{sessionId}.{hmac_hex}`.
 */
export function createSessionCookie(sessionId: string, secret: string): string {
  return `${PREFIX}${SEP}${sessionId}${SEP}${sign(sessionId, secret)}`;
}

/**
 * Parse and verify a signed cookie value.
 *
 * @returns The session ID if the signature is valid, or `null` if the value is
 *          malformed or the HMAC does not match.
 */
export function parseSessionCookie(
  cookieStr: string,
  secret: string
): string | null {
  // Must start with "s."
  if (!cookieStr.startsWith(`${PREFIX}${SEP}`)) return null;

  // Strip the prefix — remaining: "{sessionId}.{hmac}"
  const body = cookieStr.slice(PREFIX.length + SEP.length);

  // Find the last dot which separates sessionId from hmac
  const lastDot = body.lastIndexOf(SEP);
  if (lastDot === -1) return null;

  const sessionId = body.slice(0, lastDot);
  const mac = body.slice(lastDot + SEP.length);

  if (!sessionId || !mac) return null;

  const expected = sign(sessionId, secret);

  // Constant-time comparison via Node's built-in timingSafeEqual
  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(mac, 'utf8');

  if (expectedBuf.length !== actualBuf.length) return null;
  if (!timingSafeEqual(expectedBuf, actualBuf)) return null;

  return sessionId;
}
