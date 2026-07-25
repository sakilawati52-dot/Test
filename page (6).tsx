"use client";

import { useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { api } from "@/lib/api";

interface Template {
  id: string; title: string; platform: string; category: string; description: string | null; downloads: number;
}

const CATEGORIES = ["ui", "inventory", "combat", "npc", "quest", "datastore", "plugin"];

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [platform, setPlatform] = useState<string>("");
  const [category, setCategory] = useState<string>("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    api.get("/api/templates", { params: { platform: platform || undefined, category: category || undefined, search: search || undefined } })
      .then(({ data }) => setTemplates(data.templates));
  }, [platform, category, search]);

  return (
    <>
      <Navbar title="Template Library" />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <GlassCard className="mb-6 flex flex-wrap items-center gap-3 p-4">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-white/10 bg-panel px-3 py-2">
            <Search size={15} className="text-white/40" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari template..."
              className="focus-ring flex-1 bg-transparent text-sm placeholder:text-white/30 focus:outline-none"
            />
          </div>
          <select value={platform} onChange={(e) => setPlatform(e.target.value)} className="focus-ring rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm">
            <option value="">Semua Platform</option>
            <option value="roblox">Roblox</option>
            <option value="minecraft">Minecraft</option>
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="focus-ring rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm">
            <option value="">Semua Kategori</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </GlassCard>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <GlassCard key={t.id} className="p-5">
              <div className="mb-2 flex gap-2">
                <span className="rounded-full bg-neon-blue/10 px-2 py-0.5 text-[11px] capitalize text-neon-blue">{t.platform}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] capitalize text-white/50">{t.category}</span>
              </div>
              <h3 className="font-display font-medium">{t.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-white/50">{t.description}</p>
              <div className="mt-4 flex items-center justify-between text-xs text-white/40">
                <span>{t.downloads} unduhan</span>
                <button className="focus-ring flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-white/70 hover:bg-white/5">
                  <Download size={13} /> Gunakan
                </button>
              </div>
            </GlassCard>
          ))}
          {templates.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-white/40">Tidak ada template yang cocok.</p>
          )}
        </div>
      </main>
    </>
  );
}
