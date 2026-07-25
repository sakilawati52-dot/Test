import helmet from "helmet";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { Request, Response, NextFunction } from "express";
import xss from "xss";
import { env } from "../config/env";

/** Helmet — set header keamanan standar (CSP, HSTS, X-Frame-Options, dll). */
export const helmetMiddleware = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", env.CLIENT_URL],
    },
  },
  crossOriginResourcePolicy: { policy: "cross-origin" },
});

/** CORS — hanya izinkan origin frontend yang dikonfigurasi. */
export const corsMiddleware = cors({
  origin: env.CLIENT_URL,
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
});

export const compressionMiddleware = compression();

/** Rate limiter global — mencegah brute-force & abuse API. */
export const globalRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,
  max: env.RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Terlalu banyak request. Coba lagi beberapa saat lagi." },
});

/** Rate limiter lebih ketat khusus endpoint AI generation (mahal secara komputasi). */
export const aiRateLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Batas permintaan AI tercapai. Tunggu 1 menit." },
});

/** Rate limiter ketat untuk login/register — anti brute-force credential. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Terlalu banyak percobaan login. Coba lagi dalam 15 menit." },
});

/**
 * XSS sanitization middleware — membersihkan field string di body request
 * dari payload HTML/JS berbahaya sebelum masuk ke business logic.
 * (Field `code` pada generator sengaja DIKECUALIKAN karena berisi source code
 * yang sah dan akan di-escape dengan benar saat dirender di frontend.)
 */
const SKIP_SANITIZE_FIELDS = new Set(["code", "content", "snapshot"]);

function sanitizeObject(obj: any): any {
  if (typeof obj === "string") return xss(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeObject);
  if (obj && typeof obj === "object") {
    const clean: Record<string, any> = {};
    for (const [key, value] of Object.entries(obj)) {
      clean[key] = SKIP_SANITIZE_FIELDS.has(key) ? value : sanitizeObject(value);
    }
    return clean;
  }
  return obj;
}

export function xssSanitizer(req: Request, _res: Response, next: NextFunction) {
  if (req.body && typeof req.body === "object") {
    req.body = sanitizeObject(req.body);
  }
  next();
}

/**
 * Catatan proteksi SQL Injection:
 * Seluruh query database menggunakan parameterized statements ($1, $2, ...)
 * lewat `pg` driver (lihat src/db/pool.ts). Tidak ada string SQL yang dibangun
 * dari input user secara langsung di manapun pada codebase ini.
 */
