import { doubleCsrf } from "csrf-csrf";
import { env } from "../config/env";

/**
 * Double-submit-cookie CSRF protection.
 * Frontend mengambil token dari GET /api/auth/csrf-token lalu mengirimkannya
 * kembali via header `x-csrf-token` pada setiap request yang mengubah state
 * (POST/PUT/PATCH/DELETE).
 */
export const {
  doubleCsrfProtection,
  generateCsrfToken,
} = doubleCsrf({
  getSecret: () => env.CSRF_SECRET,
  cookieName: env.NODE_ENV === "production" ? "__Host-sfa.csrf" : "sfa.csrf",
  cookieOptions: {
    httpOnly: true,
    sameSite: "strict",
    secure: env.NODE_ENV === "production",
  },
  size: 64,
  getSessionIdentifier: (req) => req.ip ?? "anonymous",
});
