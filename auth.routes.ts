import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { v4 as uuid } from "uuid";
import { query } from "../db/pool";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { authRateLimiter } from "../middleware/security";
import { env } from "../config/env";
import { generateCsrfToken } from "../middleware/csrf";
import { requireAuth, type AuthedRequest } from "../middleware/auth";

export const authRouter = Router();

const cookieOpts = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: env.NODE_ENV === "production",
};

const registerSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(32).regex(/^[a-zA-Z0-9_]+$/),
  password: z.string().min(8).max(128),
});

authRouter.get("/csrf-token", (req, res) => {
  const token = generateCsrfToken(req, res);
  res.json({ csrfToken: token });
});

authRouter.post("/register", authRateLimiter, async (req, res) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Data pendaftaran tidak valid.", details: parsed.error.flatten() });
  }
  const { email, username, password } = parsed.data;

  const existing = await query(`SELECT id FROM users WHERE email = $1 OR username = $2`, [email, username]);
  if (existing.length > 0) {
    return res.status(409).json({ error: "Email atau username sudah digunakan." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const [user] = await query<{ id: string; role: string }>(
    `INSERT INTO users (email, username, password_hash) VALUES ($1, $2, $3) RETURNING id, role`,
    [email, username, passwordHash]
  );

  issueTokens(res, user.id, user.role);
  res.status(201).json({ message: "Registrasi berhasil.", user: { id: user.id, email, username } });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post("/login", authRateLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Email atau password tidak valid." });
  }
  const { email, password } = parsed.data;

  const rows = await query<{ id: string; role: string; password_hash: string | null; is_banned: boolean }>(
    `SELECT id, role, password_hash, is_banned FROM users WHERE email = $1`,
    [email]
  );
  const user = rows[0];
  if (!user || !user.password_hash) {
    return res.status(401).json({ error: "Email atau password salah." });
  }
  if (user.is_banned) {
    return res.status(403).json({ error: "Akun ini telah dinonaktifkan." });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: "Email atau password salah." });
  }

  issueTokens(res, user.id, user.role);
  res.json({ message: "Login berhasil." });
});

authRouter.post("/refresh", async (req, res) => {
  const token = req.cookies?.["sfa.refresh"];
  if (!token) return res.status(401).json({ error: "Refresh token tidak ditemukan." });

  try {
    const payload = verifyRefreshToken(token);
    issueTokens(res, payload.userId, payload.role);
    res.json({ message: "Token diperbarui." });
  } catch {
    res.status(401).json({ error: "Refresh token tidak valid." });
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie("sfa.access", cookieOpts);
  res.clearCookie("sfa.refresh", cookieOpts);
  res.json({ message: "Logout berhasil." });
});

authRouter.get("/me", requireAuth, async (req: AuthedRequest, res) => {
  const rows = await query(
    `SELECT id, email, username, avatar_url, role, plan, created_at FROM users WHERE id = $1`,
    [req.user!.id]
  );
  res.json({ user: rows[0] ?? null });
});

/**
 * OAuth (Google/GitHub) — endpoint redirect & callback.
 * Implementasi penuh menggunakan Passport strategy; di-mount di src/index.ts
 * lewat passport.authenticate('google'|'github'). Handler callback di sini
 * mengasumsikan req.user sudah diisi oleh passport middleware.
 */
authRouter.get("/oauth/:provider/callback/success", async (req: AuthedRequest, res) => {
  if (!req.user) return res.status(401).json({ error: "OAuth gagal." });
  const rows = await query<{ role: string }>(`SELECT role FROM users WHERE id = $1`, [req.user.id]);
  issueTokens(res, req.user.id, rows[0]?.role ?? "user");
  res.redirect(`${env.CLIENT_URL}/chat`);
});

function issueTokens(res: any, userId: string, role: string) {
  const access = signAccessToken({ userId, role });
  const refresh = signRefreshToken({ userId, role });
  res.cookie("sfa.access", access, { ...cookieOpts, maxAge: 15 * 60 * 1000 });
  res.cookie("sfa.refresh", refresh, { ...cookieOpts, maxAge: 7 * 24 * 60 * 60 * 1000 });
}
