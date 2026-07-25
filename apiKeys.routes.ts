import { Router } from "express";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { requireAuth, type AuthedRequest } from "../middleware/auth";
import { query } from "../db/pool";

export const apiKeysRouter = Router();
apiKeysRouter.use(requireAuth);

apiKeysRouter.get("/", async (req: AuthedRequest, res) => {
  const keys = await query(
    `SELECT id, name, key_prefix, scopes, last_used_at, revoked, created_at FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC`,
    [req.user!.id]
  );
  res.json({ keys });
});

apiKeysRouter.post("/", async (req: AuthedRequest, res) => {
  const name = (req.body?.name as string) || "Untitled key";
  const rawKey = `sfa_${crypto.randomBytes(24).toString("hex")}`;
  const prefix = rawKey.slice(0, 12);
  const hash = await bcrypt.hash(rawKey, 10);

  await query(
    `INSERT INTO api_keys (user_id, name, key_prefix, key_hash) VALUES ($1, $2, $3, $4)`,
    [req.user!.id, name, prefix, hash]
  );

  // rawKey HANYA ditampilkan sekali saat pembuatan — tidak pernah disimpan plaintext.
  res.status(201).json({ key: rawKey, message: "Simpan API key ini sekarang — tidak akan ditampilkan lagi." });
});

apiKeysRouter.delete("/:id", async (req: AuthedRequest, res) => {
  await query(`UPDATE api_keys SET revoked = TRUE WHERE id = $1 AND user_id = $2`, [req.params.id, req.user!.id]);
  res.json({ message: "API key dicabut." });
});
