"use client";

import { useEffect, useState } from "react";
import { Key, Plus, Trash2, Copy } from "lucide-react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { api } from "@/lib/api";

interface ApiKey { id: string; name: string; key_prefix: string; revoked: boolean; last_used_at: string | null }

export default function ApiDocsPage() {
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [newKey, setNewKey] = useState<string | null>(null);
  const [keyName, setKeyName] = useState("");

  async function load() {
    const { data } = await api.get("/api/api-keys");
    setKeys(data.keys);
  }
  useEffect(() => { load(); }, []);

  async function createKey() {
    const { data } = await api.post("/api/api-keys", { name: keyName || "Untitled key" });
    setNewKey(data.key);
    setKeyName("");
    load();
  }

  async function revoke(id: string) {
    await api.delete(`/api/api-keys/${id}`);
    load();
  }

  return (
    <>
      <Navbar title="API" />
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-8 space-y-6">
        <GlassCard className="p-5">
          <h2 className="font-display font-semibold mb-2">Ringkasan Endpoint</h2>
          <div className="space-y-2 text-sm text-white/60">
            <p><code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">POST /api/v1/generate</code> — generate kode Roblox/Minecraft via API key.</p>
            <p><code className="rounded bg-white/10 px-1.5 py-0.5 text-xs">GET /api/v1/usage</code> — riwayat penggunaan API key kamu.</p>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-xl bg-black/40 p-4 text-xs text-neon-blue/90 font-mono">
{`curl -X POST http://localhost:4000/api/v1/generate \\
  -H "x-api-key: sfa_xxxxxxxx" \\
  -H "Content-Type: application/json" \\
  -d '{"platform":"minecraft","type":"custom_block","description":"blok yang memancarkan cahaya saat diinjak"}'`}
          </pre>
        </GlassCard>

        <GlassCard className="p-5">
          <div className="mb-4 flex items-center gap-2">
            <Key size={16} className="text-neon-violet" />
            <h2 className="font-display font-semibold">API Keys</h2>
          </div>

          <div className="mb-4 flex gap-2">
            <input
              value={keyName}
              onChange={(e) => setKeyName(e.target.value)}
              placeholder="Nama key (contoh: bot-discord)"
              className="focus-ring flex-1 rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm"
            />
            <button onClick={createKey} className="focus-ring flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-neon-blue to-neon-violet px-4 py-2 text-sm font-medium text-void">
              <Plus size={14} /> Buat Key
            </button>
          </div>

          {newKey && (
            <div className="mb-4 flex items-center justify-between rounded-lg border border-emerald-400/30 bg-emerald-400/10 px-3 py-2 text-xs text-emerald-300">
              <code>{newKey}</code>
              <button onClick={() => navigator.clipboard.writeText(newKey)} className="focus-ring"><Copy size={13} /></button>
            </div>
          )}

          <div className="space-y-2">
            {keys.map((k) => (
              <div key={k.id} className="flex items-center justify-between rounded-lg border border-white/5 px-3 py-2 text-sm">
                <div>
                  <p className="font-medium">{k.name}</p>
                  <p className="text-xs text-white/40">{k.key_prefix}••••••••</p>
                </div>
                <button onClick={() => revoke(k.id)} className="focus-ring text-white/30 hover:text-red-400"><Trash2 size={15} /></button>
              </div>
            ))}
            {keys.length === 0 && <p className="text-sm text-white/40">Belum ada API key.</p>}
          </div>
        </GlassCard>
      </main>
    </>
  );
}
