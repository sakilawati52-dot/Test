import express from "express";
import http from "http";
import cookieParser from "cookie-parser";
import morgan from "morgan";
import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";

import { env } from "./config/env";
import {
  helmetMiddleware,
  corsMiddleware,
  compressionMiddleware,
  globalRateLimiter,
  xssSanitizer,
} from "./middleware/security";
import { doubleCsrfProtection } from "./middleware/csrf";
import { query } from "./db/pool";
import { initWebSocket } from "./services/websocket.service";

import { authRouter } from "./routes/auth.routes";
import { chatRouter } from "./routes/chat.routes";
import { generatorRouter } from "./routes/generator.routes";
import { projectsRouter } from "./routes/projects.routes";
import { templatesRouter } from "./routes/templates.routes";
import { adminRouter } from "./routes/admin.routes";
import { apiKeysRouter } from "./routes/apiKeys.routes";
import { publicApiRouter } from "./routes/publicApi.routes";

const app = express();
const server = http.createServer(app);

// ── Core middleware ─────────────────────────────────────────
app.use(helmetMiddleware);
app.use(corsMiddleware);
app.use(compressionMiddleware);
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use(xssSanitizer);
app.use(globalRateLimiter);
app.use(morgan(env.NODE_ENV === "production" ? "combined" : "dev"));
app.use(passport.initialize());

// CSRF protection untuk seluruh mutasi state via cookie-based session (bukan API key / bearer).
app.use((req, res, next) => {
  if (req.path.startsWith("/api/v1/")) return next(); // public API pakai API key, bukan cookie
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  return doubleCsrfProtection(req, res, next);
});

// ── OAuth strategies ─────────────────────────────────────────
if (env.GOOGLE_CLIENT_ID) {
  passport.use(
    new GoogleStrategy(
      {
        clientID: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        callbackURL: env.GOOGLE_CALLBACK_URL,
      },
      async (_at, _rt, profile, done) => {
        try {
          const email = profile.emails?.[0]?.value ?? `${profile.id}@google.oauth`;
          const rows = await query<{ id: string }>(
            `SELECT id FROM users WHERE email = $1`,
            [email]
          );
          let userId = rows[0]?.id;
          if (!userId) {
            const [created] = await query<{ id: string }>(
              `INSERT INTO users (email, username, avatar_url) VALUES ($1, $2, $3) RETURNING id`,
              [email, profile.displayName.replace(/\s+/g, "_").toLowerCase() + "_" + profile.id.slice(0, 4), profile.photos?.[0]?.value]
            );
            userId = created.id;
          }
          await query(
            `INSERT INTO oauth_accounts (user_id, provider, provider_uid) VALUES ($1, 'google', $2) ON CONFLICT DO NOTHING`,
            [userId, profile.id]
          );
          done(null, { id: userId });
        } catch (err) {
          done(err as Error);
        }
      }
    )
  );
  app.get("/api/auth/google", passport.authenticate("google", { scope: ["profile", "email"], session: false }));
  app.get(
    "/api/auth/google/callback",
    passport.authenticate("google", { session: false, failureRedirect: `${env.CLIENT_URL}/login?error=oauth` }),
    (req, res, next) => {
      (req as any).user = req.user;
      res.redirect(`/api/auth/oauth/google/callback/success`);
      next();
    }
  );
}

if (env.GITHUB_CLIENT_ID) {
  passport.use(
    new GitHubStrategy(
      {
        clientID: env.GITHUB_CLIENT_ID,
        clientSecret: env.GITHUB_CLIENT_SECRET,
        callbackURL: env.GITHUB_CALLBACK_URL,
      },
      async (_at: string, _rt: string, profile: any, done: any) => {
        try {
          const email = profile.emails?.[0]?.value ?? `${profile.id}@github.oauth`;
          const rows = await query<{ id: string }>(`SELECT id FROM users WHERE email = $1`, [email]);
          let userId = rows[0]?.id;
          if (!userId) {
            const [created] = await query<{ id: string }>(
              `INSERT INTO users (email, username, avatar_url) VALUES ($1, $2, $3) RETURNING id`,
              [email, `${profile.username}_${profile.id.toString().slice(0, 4)}`, profile.photos?.[0]?.value]
            );
            userId = created.id;
          }
          await query(
            `INSERT INTO oauth_accounts (user_id, provider, provider_uid) VALUES ($1, 'github', $2) ON CONFLICT DO NOTHING`,
            [userId, profile.id]
          );
          done(null, { id: userId });
        } catch (err) {
          done(err);
        }
      }
    )
  );
  app.get("/api/auth/github", passport.authenticate("github", { scope: ["user:email"], session: false }));
  app.get(
    "/api/auth/github/callback",
    passport.authenticate("github", { session: false, failureRedirect: `${env.CLIENT_URL}/login?error=oauth` }),
    (req, res) => {
      res.redirect(`/api/auth/oauth/github/callback/success`);
    }
  );
}

// ── Routes ───────────────────────────────────────────────────
app.get("/health", (_req, res) => res.json({ status: "ok", service: "scriptforge-ai-backend" }));

app.use("/api/auth", authRouter);
app.use("/api/chat", chatRouter);
app.use("/api/generator", generatorRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/templates", templatesRouter);
app.use("/api/admin", adminRouter);
app.use("/api/api-keys", apiKeysRouter);
app.use("/api/v1", publicApiRouter); // public REST API (API key auth)

// ── Error handler ───────────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  if (err?.code === "EBADCSRFTOKEN") {
    return res.status(403).json({ error: "Token CSRF tidak valid." });
  }
  res.status(err?.status ?? 500).json({ error: err?.message ?? "Terjadi kesalahan pada server." });
});

// ── WebSocket ────────────────────────────────────────────────
initWebSocket(server);

server.listen(env.PORT, () => {
  console.log(`🚀 ScriptForge AI backend berjalan di http://localhost:${env.PORT}`);
});
