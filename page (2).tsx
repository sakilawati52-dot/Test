"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, FolderOpen, Download, Upload } from "lucide-react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { api } from "@/lib/api";

interface Project {
  id: string; name: string; platform: string; description: string | null; updated_at: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState("");
  const [platform, setPlatform] = useState<"roblox" | "minecraft">("roblox");

  async function load() {
    const { data } = await api.get("/api/projects");
    setProjects(data.projects);
  }

  useEffect(() => { load(); }, []);

  async function createProject() {
    if (!name.trim()) return;
    await api.post("/api/projects", { name, platform });
    setName("");
    load();
  }

  async function removeProject(id: string) {
    await api.delete(`/api/projects/${id}`);
    load();
  }

  async function exportProject(id: string, projectName: string) {
    const { data } = await api.get(`/api/projects/${id}/export`);
    const JSZip = (await import("jszip")).default;
    const zip = new JSZip();
    for (const f of data.files as { path: string; content: string }[]) zip.file(f.path, f.content);
    const blob = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${projectName}.zip`; a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <>
      <Navbar title="Project Manager" />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <GlassCard className="mb-6 flex flex-col gap-3 p-5 md:flex-row md:items-end">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs text-white/50">Nama project</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Simulator Kebun Ajaib"
              className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm"
            />
          </div>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value as any)}
            className="focus-ring rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm"
          >
            <option value="roblox">Roblox</option>
            <option value="minecraft">Minecraft</option>
          </select>
          <button onClick={createProject} className="focus-ring flex items-center gap-2 rounded-lg bg-gradient-to-r from-neon-blue to-neon-violet px-4 py-2 text-sm font-medium text-void">
            <Plus size={15} /> Buat Project
          </button>
        </GlassCard>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <GlassCard key={p.id} className="p-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[11px] capitalize text-white/50">{p.platform}</span>
                <button onClick={() => removeProject(p.id)} className="focus-ring text-white/30 hover:text-red-400">
                  <Trash2 size={15} />
                </button>
              </div>
              <h3 className="font-display font-medium">{p.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-white/50">{p.description || "Belum ada deskripsi."}</p>
              <div className="mt-4 flex gap-2">
                <button className="focus-ring flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/70 hover:bg-white/5">
                  <FolderOpen size={13} /> Buka
                </button>
                <button onClick={() => exportProject(p.id, p.name)} className="focus-ring flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1.5 text-xs text-white/70 hover:bg-white/5">
                  <Download size={13} /> Export ZIP
                </button>
              </div>
            </GlassCard>
          ))}
          {projects.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-white/40">Belum ada project. Buat satu di atas.</p>
          )}
        </div>
      </main>
    </>
  );
}
