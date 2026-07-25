import { Router } from "express";
import { z } from "zod";
import { query } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../middleware/auth";

export const templatesRouter = Router();

templatesRouter.get("/", async (req, res) => {
  const { platform, category, search } = req.query as { platform?: string; category?: string; search?: string };

  const conditions: string[] = [];
  const params: any[] = [];

  if (platform) {
    params.push(platform);
    conditions.push(`platform = $${params.length}`);
  }
  if (category) {
    params.push(category);
    conditions.push(`category = $${params.length}`);
  }
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`title ILIKE $${params.length}`);
  }

  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const templates = await query(
    `SELECT id, title, platform, category, description, language, tags, downloads, created_at
     FROM templates ${where} ORDER BY downloads DESC LIMIT 100`,
    params
  );
  res.json({ templates });
});

templatesRouter.get("/:id", async (req, res) => {
  const rows = await query(`SELECT * FROM templates WHERE id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "Template tidak ditemukan." });
  res.json({ template: rows[0] });
});

templatesRouter.post("/:id/download", async (req, res) => {
  await query(`UPDATE templates SET downloads = downloads + 1 WHERE id = $1`, [req.params.id]);
  const rows = await query(`SELECT code, language FROM templates WHERE id = $1`, [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: "Template tidak ditemukan." });
  res.json(rows[0]);
});

const createSchema = z.object({
  title: z.string().min(1).max(160),
  platform: z.enum(["roblox", "minecraft"]),
  category: z.string().min(1).max(48),
  description: z.string().max(1000).optional(),
  code: z.string().min(1),
  language: z.string().min(1).max(32),
  tags: z.array(z.string()).optional(),
});

/** Kontribusi template komunitas — perlu login. */
templatesRouter.post("/", requireAuth, async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Data template tidak valid." });

  const [template] = await query(
    `INSERT INTO templates (title, platform, category, description, code, language, tags, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id, title`,
    [
      parsed.data.title,
      parsed.data.platform,
      parsed.data.category,
      parsed.data.description ?? null,
      parsed.data.code,
      parsed.data.language,
      parsed.data.tags ?? [],
      req.user!.id,
    ]
  );
  res.status(201).json({ template });
});
