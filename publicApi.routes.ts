import { Router } from "express";
import { z } from "zod";
import { requireApiKey, type AuthedRequest } from "../middleware/auth";
import { screenPrompt } from "../utils/safety";
import { buildGeneratorPrompt, ROBLOX_GENERATOR_TYPES, MINECRAFT_GENERATOR_TYPES } from "../services/prompt.templates";
import { streamChatCompletion } from "../services/aiProvider.service";
import { query } from "../db/pool";
import { env } from "../config/env";

/**
 * Public API v1 — dikonsumsi oleh developer eksternal via API key (header `x-api-key`).
 * Didokumentasikan di halaman /api-docs pada frontend.
 */
export const publicApiRouter = Router();
publicApiRouter.use(requireApiKey);

const generateSchema = z.object({
  platform: z.enum(["roblox", "minecraft"]),
  type: z.string(),
  description: z.string().min(3).max(4000),
});

publicApiRouter.post("/generate", async (req: AuthedRequest, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Input tidak valid." });

  const validTypes = parsed.data.platform === "roblox" ? ROBLOX_GENERATOR_TYPES : MINECRAFT_GENERATOR_TYPES;
  if (!(validTypes as readonly string[]).includes(parsed.data.type)) {
    return res.status(400).json({ error: "Tipe generator tidak dikenal." });
  }

  const screening = screenPrompt(parsed.data.description);
  if (!screening.allowed) return res.status(403).json({ error: screening.reason });

  const { system, user } = buildGeneratorPrompt(parsed.data as any);
  let full = "";

  await streamChatCompletion(env.DEFAULT_AI_PROVIDER as any, system, [{ role: "user", content: user }], {
    onToken: () => {},
    onDone: (text) => { full = text; },
    onError: (err) => { throw err; },
  }).catch((err) => res.status(502).json({ error: err.message }));

  if (res.headersSent) return;

  await query(
    `INSERT INTO ai_usage_logs (user_id, api_key_id, provider, feature, status) VALUES ($1, $2, $3, $4, 'success')`,
    [req.user!.id, req.apiKeyId, env.DEFAULT_AI_PROVIDER, `api:generate:${parsed.data.platform}:${parsed.data.type}`]
  );

  res.json({ code: full });
});

publicApiRouter.get("/usage", async (req: AuthedRequest, res) => {
  const rows = await query(
    `SELECT feature, status, created_at FROM ai_usage_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT 100`,
    [req.user!.id]
  );
  res.json({ usage: rows });
});
