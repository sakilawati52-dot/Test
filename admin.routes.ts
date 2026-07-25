import { Router } from "express";
import { requireAuth, requireAdmin, type AuthedRequest } from "../middleware/auth";
import { query } from "../db/pool";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get("/dashboard", async (_req, res) => {
  const [[userCount], [projectCount], [chatCount], usageToday] = await Promise.all([
    query<{ count: string }>(`SELECT COUNT(*) FROM users`),
    query<{ count: string }>(`SELECT COUNT(*) FROM projects`),
    query<{ count: string }>(`SELECT COUNT(*) FROM chat_sessions`),
    query(`SELECT feature, COUNT(*) AS total FROM ai_usage_logs WHERE created_at > now() - interval '24 hours' GROUP BY feature ORDER BY total DESC LIMIT 10`),
  ]);
  res.json({
    totalUsers: Number(userCount.count),
    totalProjects: Number(projectCount.count),
    totalChatSessions: Number(chatCount.count),
    topFeaturesToday: usageToday,
  });
});

adminRouter.get("/users", async (req, res) => {
  const { search } = req.query as { search?: string };
  const rows = search
    ? await query(
        `SELECT id, email, username, role, plan, is_active, is_banned, created_at FROM users WHERE email ILIKE $1 OR username ILIKE $1 ORDER BY created_at DESC LIMIT 200`,
        [`%${search}%`]
      )
    : await query(`SELECT id, email, username, role, plan, is_active, is_banned, created_at FROM users ORDER BY created_at DESC LIMIT 200`);
  res.json({ users: rows });
});

adminRouter.patch("/users/:id", async (req: AuthedRequest, res) => {
  const { role, plan, is_banned, is_active } = req.body ?? {};
  await query(
    `UPDATE users SET
       role = COALESCE($1, role),
       plan = COALESCE($2, plan),
       is_banned = COALESCE($3, is_banned),
       is_active = COALESCE($4, is_active),
       updated_at = now()
     WHERE id = $5`,
    [role ?? null, plan ?? null, is_banned ?? null, is_active ?? null, req.params.id]
  );
  await query(`INSERT INTO admin_logs (actor_id, action, target, metadata) VALUES ($1, 'update_user', $2, $3)`, [
    req.user!.id,
    req.params.id,
    JSON.stringify(req.body ?? {}),
  ]);
  res.json({ message: "User diperbarui." });
});

adminRouter.get("/usage", async (_req, res) => {
  const rows = await query(
    `SELECT date_trunc('day', created_at) AS day, provider, COUNT(*) AS total
     FROM ai_usage_logs
     WHERE created_at > now() - interval '30 days'
     GROUP BY day, provider ORDER BY day DESC`
  );
  res.json({ usage: rows });
});

adminRouter.get("/logs", async (_req, res) => {
  const rows = await query(
    `SELECT al.id, al.action, al.target, al.metadata, al.created_at, u.username AS actor
     FROM admin_logs al LEFT JOIN users u ON u.id = al.actor_id
     ORDER BY al.created_at DESC LIMIT 200`
  );
  res.json({ logs: rows });
});

adminRouter.get("/api-keys", async (_req, res) => {
  const rows = await query(
    `SELECT ak.id, ak.name, ak.key_prefix, ak.revoked, ak.last_used_at, u.username AS owner
     FROM api_keys ak JOIN users u ON u.id = ak.user_id
     ORDER BY ak.created_at DESC LIMIT 200`
  );
  res.json({ apiKeys: rows });
});
