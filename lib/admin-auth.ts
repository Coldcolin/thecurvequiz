import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "admin_session";

const TOKEN_PAYLOAD = "authorized";

function getSecret(): string {
  const passcode = process.env.ADMIN_PASSCODE;
  if (!passcode) {
    throw new Error("ADMIN_PASSCODE is not set. Add it to .env.local.");
  }
  return passcode;
}

function constantTimeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * The cookie never stores the raw passcode — only an HMAC of a fixed
 * payload keyed by it, so the secret itself is never re-exposed on every
 * subsequent request or log line.
 */
export function createAdminToken(): string {
  return createHmac("sha256", getSecret()).update(TOKEN_PAYLOAD).digest("hex");
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  try {
    return constantTimeEqual(token, createAdminToken());
  } catch {
    return false;
  }
}

export function verifyPasscode(passcode: string): boolean {
  try {
    return constantTimeEqual(passcode, getSecret());
  } catch {
    return false;
  }
}
