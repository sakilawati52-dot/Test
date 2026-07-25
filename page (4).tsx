import Link from "next/link";
import { ArrowRight, Blocks, Gamepad2, Hammer, ShieldCheck, Zap, Terminal } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import Navbar from "@/components/Navbar";

const ROBLOX_FEATURES = [
  "LocalScript & ModuleScript", "DataStore + ProfileService", "Tycoon, Simulator, Tower Defense",
  "Combat, Inventory, Quest System", "Plugin Roblox Studio", "Fix Error & Optimasi Performa",
];

const MINECRAFT_FEATURES = [
  "Fabric, Forge, NeoForge Mod", "Spigot, Paper, Bukkit Plugin", "Custom Mob, Boss, Item, Block",
  "World Gen, Biome, Dimension", "Datapack & Resource Pack", "Fix Error & Optimasi Mod",
];

export default function HomePage() {
  return (
    <>
      <Navbar title="Home" />
      <main className="mx-auto max-w-6xl px-4 py-12 md:px-8 md:py-20">
        {/* Hero */}
        <section className="grid gap-10 md:grid-cols-2 md:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-neon-blue/30 bg-neon-blue/10 px-3 py-1 text-xs text-neon-blue">
              <Zap size={12} /> Dibangun khusus untuk dua ekosistem: Roblox &amp; Minecraft
            </div>
            <h1 className="font-display text-4xl font-semibold leading-tight md:text-5xl">
              Tulis script Roblox dan mod Minecraft <span className="text-gradient">tanpa keluar dari alur ngoding</span>.
            </h1>
            <p className="mt-5 text-white/60 md:text-lg">
              ScriptForge AI mengerti Luau, Java, Fabric, Forge, NeoForge, Spigot, Paper, dan Bukkit — dari generate
              sistem tycoon sampai custom boss mob, lengkap dengan debugging, optimasi, dan dokumentasi otomatis.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/chat" className="focus-ring inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-neon-blue to-neon-violet px-5 py-3 text-sm font-medium text-void shadow-glow transition-transform hover:scale-[1.02]">
                Mulai AI Chat <ArrowRight size={16} />
              </Link>
              <Link href="/generator" className="focus-ring inline-flex items-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-medium text-white/80 hover:bg-white/5">
                Coba Code Generator
              </Link>
            </div>
          </div>

          {/* Signature element: mock terminal generating a script */}
          <GlassCard strong glowColor="blue" className="p-5">
            <div className="mb-3 flex items-center gap-2 text-xs text-white/40">
              <Terminal size={13} /> generator — roblox / tycoon_system.lua
            </div>
            <pre className="overflow-x-auto rounded-xl bg-black/40 p-4 text-[12.5px] leading-relaxed text-neon-blue/90 font-mono">
{`local Players = game:GetService("Players")
local plot = TycoonPlot.new(player)

plot:OnPurchase(function(button)
    plot:Unlock(button.Id)
    plot:UpdateIncome(button.Value)
end)

-- ✓ error handling ditambahkan otomatis
-- ✓ struktur modular siap dikembangkan`}
            </pre>
            <div className="mt-3 flex items-center gap-2 text-xs text-white/40">
              <span className="h-1.5 w-1.5 rounded-full bg-neon-blue animate-pulseGlow" />
              Streaming dari AI provider pilihanmu
            </div>
          </GlassCard>
        </section>

        {/* Platform focus */}
        <section className="mt-24 grid gap-6 md:grid-cols-2">
          <GlassCard className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-neon-blue/15 text-neon-blue"><Gamepad2 size={20} /></div>
              <h2 className="font-display text-xl font-semibold">Roblox (Luau)</h2>
            </div>
            <ul className="space-y-2 text-sm text-white/65">
              {ROBLOX_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-neon-blue" />{f}</li>
              ))}
            </ul>
          </GlassCard>

          <GlassCard className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-neon-violet/15 text-neon-violet"><Blocks size={20} /></div>
              <h2 className="font-display text-xl font-semibold">Minecraft (Java &amp; server)</h2>
            </div>
            <ul className="space-y-2 text-sm text-white/65">
              {MINECRAFT_FEATURES.map((f) => (
                <li key={f} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-neon-violet" />{f}</li>
              ))}
            </ul>
          </GlassCard>
        </section>

        {/* Safety */}
        <section className="mt-16">
          <GlassCard className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300"><ShieldCheck size={22} /></div>
            <div>
              <h3 className="font-display font-semibold">Kebijakan kode yang aman</h3>
              <p className="mt-1 text-sm text-white/60">
                ScriptForge AI menolak permintaan untuk membuat exploit, pencuri akun, bypass anti-cheat, atau kode
                yang merugikan game/server lain — fokus kami murni pada pengembangan yang sah.
              </p>
            </div>
          </GlassCard>
        </section>

        <section className="mt-16 text-center">
          <Hammer className="mx-auto mb-3 text-neon-violet" size={22} />
          <p className="text-white/50 text-sm">Siap membangun sistem game berikutnya?</p>
          <Link href="/generator" className="focus-ring mt-4 inline-flex items-center gap-2 rounded-xl border border-neon-violet/30 bg-neon-violet/10 px-5 py-3 text-sm font-medium text-neon-violet hover:bg-neon-violet/20">
            Buka Code Generator <ArrowRight size={16} />
          </Link>
        </section>
      </main>
    </>
  );
}
