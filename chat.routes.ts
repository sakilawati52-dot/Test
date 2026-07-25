import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { aiRateLimiter } from "../middleware/security";

export const chatRouter = Router();
chatRouter.use(requireAuth);

chatRouter.get("/sessions", async (req: AuthedRequest, res) => {
  const sessions = await query(
    `SELECT id, title, provider, created_at, updated_at FROM chat_sessions WHERE user_id = $1 ORDER BY updated_at DESC`,
    [req.user!.id]
  );
  res.json({ sessions });
});

chatRouter.post("/sessions", async (req: AuthedRequest, res) => {
  const title = (req.body?.title as string) || "New chat";
  const provider = (req.body?.provider as string) || "anthropic";
  const [session] = await query(
    `INSERT INTO chat_sessions (user_id, title, provider) VALUES ($1, $2, $3) RETURNING id, title, provider, created_at`,
    [req.user!.id, title, provider]
  );
  res.status(201).json({ session });
});

chatRouter.get("/sessions/:id/messages", async (req: AuthedRequest, res) => {
  const owns = await query(`SELECT id FROM chat_sessions WHERE id = $1 AND user_id = $2`, [req.params.id, req.user!.id]);
  if (owns.length === 0) return res.status(404).json({ error: "Sesi tidak ditemukan." });

  const messages = await query(
    `SELECT id, role, content, created_at FROM chat_messages WHERE session_id = $1 ORDER BY created_at ASC`,
    [req.params.id]
  );
  res.json({ messages });
});

const sendMessageSchema = z.object({
  content: z.string().min(1).max(8000),
});

/** Simpan pesan user (dipanggil sebelum trigger streaming via WebSocket). */
chatRouter.post("/sessions/:id/messages", aiRateLimiter, async (req: AuthedRequest, res) => {
  const parsed = sendMessageSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Pesan tidak valid." });

  const owns = await query(`SELECT id FROM chat_sessions WHERE id = $1 AND user_id = $2`, [req.params.id, req.user!.id]);
  if (owns.length === 0) return res.status(404).json({ error: "Sesi tidak ditemukan." });

  const [message] = await query(
    `INSERT INTO chat_messages (session_id, role, content) VALUES ($1, 'user', $2) RETURNING id, role, content, created_at`,
    [req.params.id, parsed.data.content]
  );
  await query(`UPDATE chat_sessions SET updated_at = now() WHERE id = $1`, [req.params.id]);

  res.status(201).json({ message });
});

chatRouter.delete("/sessions/:id", async (req: AuthedRequest, res) => {
  await query(`DELETE FROM chat_sessions WHERE id = $1 AND user_id = $2`, [req.params.id, req.user!.id]);
  res.json({ message: "Sesi dihapus." });
});
