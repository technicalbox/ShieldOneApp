import crypto from "node:crypto";

export interface AdminAuthResult {
  authorized: boolean;
  statusCode?: number;
  reason?: string;
}

/**
 * Validates administrative / cron bearer tokens using constant-time comparison.
 * Protects server-side endpoints and background worker triggers from unauthorized execution.
 */
export function verifyAdminAuthorization(request: Request): AdminAuthResult {
  const authSecret = process.env.ADMIN_API_SECRET || process.env.CRON_SECRET;
  if (!authSecret || authSecret.trim().length === 0) {
    return {
      authorized: false,
      statusCode: 500,
      reason: "ADMIN_API_SECRET or CRON_SECRET is not configured on the server",
    };
  }

  const authHeader = request.headers.get("authorization") || request.headers.get("x-admin-secret");
  if (!authHeader) {
    return {
      authorized: false,
      statusCode: 401,
      reason: "Missing administrative authorization credentials",
    };
  }

  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : authHeader.trim();
  if (!token) {
    return {
      authorized: false,
      statusCode: 401,
      reason: "Empty bearer authorization token",
    };
  }

  const secretBuf = Buffer.from(authSecret.trim());
  const tokenBuf = Buffer.from(token);

  if (secretBuf.length !== tokenBuf.length) {
    return {
      authorized: false,
      statusCode: 401,
      reason: "Invalid administrative authorization token",
    };
  }

  const matches = crypto.timingSafeEqual(secretBuf, tokenBuf);
  if (!matches) {
    return {
      authorized: false,
      statusCode: 401,
      reason: "Invalid administrative authorization token",
    };
  }

  return { authorized: true };
}

