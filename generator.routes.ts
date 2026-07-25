import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { aiRateLimiter } from "../middleware/security";
import { screenPrompt } from "../utils/safety";
import {
  buildGeneratorPrompt,
  ROBLOX_GENERATOR_TYPES,
  MINECRAFT_GENERATOR_TYPES,
} from "../services/prompt.templates";
import { streamChatCompletion, type AiProvider } from "../services/aiProvider.service";
import { query } from "../db/pool";

export const generatorRouter = Router();
generatorRouter.use(requireAuth, aiRateLimiter);

const generateSchema = z.object({
  platform: z.enum(["roblox", "minecraft"]),
  type: z.string(),
  description: z.string().min(3).max(4000),
  existingCode: z.string().max(20000).optional(),
  targetLoader: z.string().optional(),
  targetVersion: z.string().optional(),
  provider: z.enum(["openai", "anthropic", "gemini", "deepseek", "openrouter", "ollama"]).optional(),
});

/** Daftar seluruh tipe generator yang tersedia (dipakai frontend untuk render pilihan). */
generatorRouter.get("/types", (_req, res) => {
  res.json({
    roblox: ROBLOX_GENERATOR_TYPES,
    minecraft: MINECRAFT_GENERATOR_TYPES,
  });
});

/**
 * Endpoint generate utama — non-streaming (SSE via /generate/stream tersedia terpisah).
 * Satu endpoint generik untuk seluruh 57 kombinasi platform x type, didorong oleh
 * prompt.templates.ts, sehingga menghindari duplikasi 57 handler terpisah.
 */
generatorRouter.post("/generate", async (req: AuthedRequest, res) => {
  const parsed = generateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Input tidak valid.", details: parsed.error.flatten() });
  }
  const input = parsed.data;

  const validTypes = input.platform === "roblox" ? ROBLOX_GENERATOR_TYPES : MINECRAFT_GENERATOR_TYPES;
  if (!(validTypes as readonly string[]).includes(input.type)) {
    return res.status(400).json({ error: `Tipe generator tidak dikenal untuk platform ${input.platform}.` });
  }

  const screening = screenPrompt(`${input.description} ${input.existingCode ?? ""}`);
  if (!screening.allowed) {
    await query(
      `INSERT INTO ai_usage_logs (user_id, provider, feature, status) VALUES ($1, $2, $3, 'blocked')`,
      [req.user!.id, input.provider ?? "anthropic", `generator:${input.platform}:${input.type}`]
    );
    return res.status(403).json({ error: screening.reason });
  }

  const { system, user } = buildGeneratorPrompt(input as any);
  const startedAt = Date.now();
  let full = "";

  await streamChatCompletion(
    (input.provider ?? "anthropic") as AiProvider,
    system,
    [{ role: "user", content: user }],
    {
      onToken: () => {},
      onDone: async (text) => {
        full = text;
      },
      onError: (err) => {
        throw err;
      },
    }
  ).catch((err) => {
    return res.status(502).json({ error: `Gagal generate kode: ${err.message}` });
  });

  if (res.headersSent) return;

  await query(
    `INSERT INTO ai_usage_logs (user_id, provider, feature, latency_ms, status) VALUES ($1, $2, $3, $4, 'success')`,
    [req.user!.id, input.provider ?? "anthropic", `generator:${input.platform}:${input.type}`, Date.now() - startedAt]
  );

  res.json({ code: full, platform: input.platform, type: input.type });
});
