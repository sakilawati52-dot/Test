"use client";

import { useState } from "react";
import { Wand2, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import CodeEditor from "@/components/CodeEditor";
import { api } from "@/lib/api";

const ROBLOX_TYPES = [
  ["local_script", "LocalScript"], ["script", "Script"], ["module_script", "ModuleScript"],
  ["plugin", "Plugin Studio"], ["ui", "UI"], ["remote_event", "RemoteEvent"],
  ["remote_function", "RemoteFunction"], ["npc", "NPC"], ["inventory", "Inventory"],
  ["quest", "Quest"], ["shop", "Shop"], ["combat", "Combat"], ["datastore", "DataStore"],
  ["profile_service", "ProfileService"], ["leaderboard", "Leaderboard"], ["saving_system", "Saving System"],
  ["animation", "Animation"], ["vehicle", "Vehicle"], ["tycoon", "Tycoon"], ["simulator", "Simulator"],
  ["tower_defense", "Tower Defense"], ["fps", "FPS"], ["racing", "Racing"], ["obby", "Obby"],
  ["convert_script", "Convert Script"], ["fix_error", "Fix Error"], ["explain_code", "Explain Code"],
  ["optimize_script", "Optimize Script"], ["auto_documentation", "Auto Documentation"],
];

const MINECRAFT_TYPES = [
  ["fabric_mod", "Fabric Mod"], ["forge_mod", "Forge Mod"], ["neoforge_mod", "NeoForge Mod"],
  ["spigot_plugin", "Spigot Plugin"], ["paper_plugin", "Paper Plugin"], ["bukkit_plugin", "Bukkit Plugin"],
  ["custom_block", "Custom Block"], ["item", "Item"], ["weapon", "Weapon"], ["armor", "Armor"],
  ["mob", "Mob"], ["boss", "Boss"], ["structure", "Structure"], ["biome", "Biome"],
  ["dimension", "Dimension"], ["gui", "GUI"], ["command", "Command"], ["event", "Event"],
  ["recipe", "Recipe"], ["achievement", "Achievement"], ["particle", "Particle"],
  ["world_generation", "World Generation"], ["config", "Config"], ["resource_pack", "Resource Pack"],
  ["datapack", "Datapack"], ["fix_error", "Fix Error"], ["explain_code", "Explain Code"],
  ["optimize_mod", "Optimize Mod"],
];

export default function GeneratorPage() {
  const [platform, setPlatform] = useState<"roblox" | "minecraft">("roblox");
  const [type, setType] = useState(ROBLOX_TYPES[0][0]);
  const [description, setDescription] = useState("");
  const [existingCode, setExistingCode] = useState("");
  const [output, setOutput] = useState("-- Hasil generate akan muncul di sini");
  const [loading, setLoading] = useState(false);

  const types = platform === "roblox" ? ROBLOX_TYPES : MINECRAFT_TYPES;
  const editorLang = platform === "roblox" ? "lua" : "java";

  async function handleGenerate() {
    if (!description.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post("/api/generator/generate", {
        platform, type, description, existingCode: existingCode || undefined,
      });
      setOutput(data.code);
    } catch (err: any) {
      setOutput(`-- Error: ${err?.response?.data?.error ?? "Gagal generate kode."}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar title="Code Generator" />
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">
        <div className="mb-5 flex gap-2">
          {(["roblox", "minecraft"] as const).map((p) => (
            <button
              key={p}
              onClick={() => { setPlatform(p); setType(p === "roblox" ? ROBLOX_TYPES[0][0] : MINECRAFT_TYPES[0][0]); }}
              className={`focus-ring rounded-xl border px-4 py-2 text-sm capitalize transition ${
                platform === p ? "border-neon-blue/40 bg-neon-blue/10 text-neon-blue" : "border-white/10 text-white/60 hover:bg-white/5"
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
          <GlassCard className="h-fit space-y-4 p-5">
            <div>
              <label className="mb-1.5 block text-xs text-white/50">Tipe generator</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm"
              >
                {types.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-white/50">Deskripsi kebutuhan</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={5}
                placeholder="Contoh: buat sistem inventory dengan drag & drop dan stack item..."
                className="focus-ring w-full resize-none rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm placeholder:text-white/30"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-white/50">Kode yang ada (opsional — untuk fix/explain/optimize)</label>
              <textarea
                value={existingCode}
                onChange={(e) => setExistingCode(e.target.value)}
                rows={5}
                placeholder="Tempel kode di sini..."
                className="focus-ring w-full resize-none rounded-lg border border-white/10 bg-panel px-3 py-2 text-xs font-mono placeholder:text-white/30"
              />
            </div>

            <button
              onClick={handleGenerate}
              disabled={loading}
              className="focus-ring flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-neon-blue to-neon-violet py-2.5 text-sm font-medium text-void shadow-glow disabled:opacity-50"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} />}
              {loading ? "Generating..." : "Generate Kode"}
            </button>
          </GlassCard>

          <GlassCard className="p-2">
            <CodeEditor value={output} language={editorLang} height="640px" />
          </GlassCard>
        </div>
      </main>
    </>
  );
}
