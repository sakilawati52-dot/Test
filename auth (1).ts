import { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { verifyAccessToken } from "../utils/jwt";
import { query } from "../db/pool";

export interface AuthedRequest extends Request {
  user?: { id: string; role: string };
  apiKeyId?: string;
}

/** Wajibkan login via JWT access token (cookie `sfa.access` atau header Authorization). */
export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  const bearer = req.headers.authorization?.startsWith("Bearer ")
    ? req.headers.authorization.slice(7)
    : undefined;
  const token = req.cookies?.["sfa.access"] ?? bearer;

  if (!token) {
    return res.status(401).json({ error: "Autentikasi diperlukan." });
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { id: payload.userId, role: payload.role };
    next();
  } catch {
    return res.status(401).json({ error: "Token tidak valid atau kedaluwarsa." });
  }
}

/** Wajibkan role admin. */
export function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ error: "Akses ditolak — khusus admin." });
  }
  next();
}

/** Autentikasi via API key publik (untuk endpoint /api/v1/*). */
export async function requireApiKey(req: AuthedRequest, res: Response, next: NextFunction) {
  const key = req.headers["x-api-key"] as string | undefined;
  if (!key || !key.startsWith("sfa_")) {
    return res.status(401).json({ error: "API key tidak valid." });
  }

  const prefix = key.slice(0, 12);
  const rows = await query<{ id: string; user_id: string; key_hash: string; revoked: boolean }>(
    `SELECT id, user_id, key_hash, revoked FROM api_keys WHERE key_prefix = $1`,
    [prefix]
  );

  const record = rows[0];
  if (!record || record.revoked) {
    return res.status(401).json({ error: "API key tidak ditemukan atau sudah dicabut." });
  }

  const valid = await bcrypt.compare(key, record.key_hash);
  if (!valid) {
    return res.status(401).json({ error: "API key tidak valid." });
  }

  await query(`UPDATE api_keys SET last_used_at = now() WHERE id = $1`, [record.id]);

  req.user = { id: record.user_id, role: "user" };
  req.apiKeyId = record.id;
  next();
}
