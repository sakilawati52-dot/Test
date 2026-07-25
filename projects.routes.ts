import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { query } from "../db/pool";

export const projectsRouter = Router();
projectsRouter.use(requireAuth);

projectsRouter.get("/", async (req: AuthedRequest, res) => {
  const projects = await query(
    `SELECT id, name, platform, description, created_at, updated_at FROM projects WHERE user_id = $1 ORDER BY updated_at DESC`,
    [req.user!.id]
  );
  res.json({ projects });
});

const createSchema = z.object({
  name: z.string().min(1).max(120),
  platform: z.enum(["roblox", "minecraft"]),
  description: z.string().max(1000).optional(),
});

projectsRouter.post("/", async (req: AuthedRequest, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Data project tidak valid." });

  const [project] = await query(
    `INSERT INTO projects (user_id, name, platform, description) VALUES ($1, $2, $3, $4) RETURNING *`,
    [req.user!.id, parsed.data.name, parsed.data.platform, parsed.data.description ?? null]
  );
  res.status(201).json({ project });
});

async function assertOwnership(projectId: string, userId: string) {
  const rows = await query(`SELECT id FROM projects WHERE id = $1 AND user_id = $2`, [projectId, userId]);
  return rows.length > 0;
}

projectsRouter.patch("/:id", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const { name, description } = req.body ?? {};
  await query(
    `UPDATE projects SET name = COALESCE($1, name), description = COALESCE($2, description), updated_at = now() WHERE id = $3`,
    [name ?? null, description ?? null, req.params.id]
  );
  res.json({ message: "Project diperbarui." });
});

projectsRouter.delete("/:id", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  await query(`DELETE FROM projects WHERE id = $1`, [req.params.id]);
  res.json({ message: "Project dihapus." });
});

/** ── File management ─────────────────────────────────────── */
projectsRouter.get("/:id/files", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const files = await query(
    `SELECT id, path, language, content, updated_at FROM project_files WHERE project_id = $1 ORDER BY path ASC`,
    [req.params.id]
  );
  res.json({ files });
});

const fileSchema = z.object({
  path: z.string().min(1).max(255),
  language: z.string().min(1).max(32).default("lua"),
  content: z.string().max(500_000).default(""),
});

/** Upsert file (auto-save juga memakai endpoint ini). */
projectsRouter.put("/:id/files", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const parsed = fileSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Data file tidak valid." });

  const [file] = await query(
    `INSERT INTO project_files (project_id, path, language, content)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (project_id, path)
     DO UPDATE SET content = EXCLUDED.content, language = EXCLUDED.language, updated_at = now()
     RETURNING id, path, language, content, updated_at`,
    [req.params.id, parsed.data.path, parsed.data.language, parsed.data.content]
  );
  res.json({ file });
});

projectsRouter.delete("/:id/files/:fileId", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  await query(`DELETE FROM project_files WHERE id = $1 AND project_id = $2`, [req.params.fileId, req.params.id]);
  res.json({ message: "File dihapus." });
});

/** ── Export ke ZIP (JSON manifest — build ZIP dilakukan di frontend via JSZip
 *   dari data ini, agar backend tetap ringan tanpa dependency ekstra). ──── */
projectsRouter.get("/:id/export", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const [project] = await query(`SELECT name, platform FROM projects WHERE id = $1`, [req.params.id]);
  const files = await query(`SELECT path, content FROM project_files WHERE project_id = $1`, [req.params.id]);
  res.json({ project, files });
});

const importSchema = z.object({
  files: z.array(z.object({ path: z.string(), content: z.string(), language: z.string().default("lua") })),
});

projectsRouter.post("/:id/import", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const parsed = importSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Data import tidak valid." });

  for (const f of parsed.data.files) {
    await query(
      `INSERT INTO project_files (project_id, path, language, content)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (project_id, path) DO UPDATE SET content = EXCLUDED.content, updated_at = now()`,
      [req.params.id, f.path, f.language, f.content]
    );
  }
  res.json({ message: `${parsed.data.files.length} file berhasil diimport.` });
});

/** ── Version history ─────────────────────────────────────── */
projectsRouter.post("/:id/versions", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const files = await query(`SELECT path, content, language FROM project_files WHERE project_id = $1`, [req.params.id]);
  const label = (req.body?.label as string) || `Snapshot ${new Date().toISOString()}`;

  const [version] = await query(
    `INSERT INTO project_versions (project_id, label, snapshot) VALUES ($1, $2, $3) RETURNING id, label, created_at`,
    [req.params.id, label, JSON.stringify(files)]
  );
  res.status(201).json({ version });
});

projectsRouter.get("/:id/versions", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const versions = await query(
    `SELECT id, label, created_at FROM project_versions WHERE project_id = $1 ORDER BY created_at DESC`,
    [req.params.id]
  );
  res.json({ versions });
});

projectsRouter.post("/:id/versions/:versionId/restore", async (req: AuthedRequest, res) => {
  if (!(await assertOwnership(req.params.id, req.user!.id))) {
    return res.status(404).json({ error: "Project tidak ditemukan." });
  }
  const [version] = await query<{ snapshot: any }>(
    `SELECT snapshot FROM project_versions WHERE id = $1 AND project_id = $2`,
    [req.params.versionId, req.params.id]
  );
  if (!version) return res.status(404).json({ error: "Versi tidak ditemukan." });

  for (const f of version.snapshot as { path: string; content: string; language: string }[]) {
    await query(
      `INSERT INTO project_files (project_id, path, language, content)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (project_id, path) DO UPDATE SET content = EXCLUDED.content, updated_at = now()`,
      [req.params.id, f.path, f.language, f.content]
    );
  }
  res.json({ message: "Project dikembalikan ke versi terpilih." });
});
