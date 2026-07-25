import fs from "fs";
import path from "path";
import { pool } from "./pool";

async function migrate() {
  const schemaPath = path.join(__dirname, "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf-8");
  console.log("▶ Menjalankan schema.sql ke database...");
  await pool.query(sql);
  console.log("✅ Migrasi database selesai.");
  await pool.end();
}

migrate().catch((err) => {
  console.error("❌ Migrasi gagal:", err);
  process.exit(1);
});
