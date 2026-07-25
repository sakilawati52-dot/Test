"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { api } from "@/lib/api";
import { Users, FolderKanban, MessageSquare, Activity } from "lucide-react";

interface Dashboard {
  totalUsers: number; totalProjects: number; totalChatSessions: number;
  topFeaturesToday: { feature: string; total: string }[];
}

export default function AdminPage() {
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);

  useEffect(() => {
    api.get("/api/admin/dashboard").then(({ data }) => setDashboard(data)).catch(() => {});
  }, []);

  const stats = [
    { label: "Total User", value: dashboard?.totalUsers ?? "-", icon: Users, color: "text-neon-blue" },
    { label: "Total Project", value: dashboard?.totalProjects ?? "-", icon: FolderKanban, color: "text-neon-violet" },
    { label: "Sesi Chat", value: dashboard?.totalChatSessions ?? "-", icon: MessageSquare, color: "text-neon-pink" },
  ];

  return (
    <>
      <Navbar title="Admin Panel" />
      <main className="mx-auto max-w-6xl px-4 py-6 md:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, color }) => (
            <GlassCard key={label} className="p-5">
              <Icon className={color} size={20} />
              <p className="mt-3 text-2xl font-display font-semibold">{value}</p>
              <p className="text-xs text-white/50">{label}</p>
            </GlassCard>
          ))}
        </div>

        <GlassCard className="mt-6 p-5">
          <div className="mb-3 flex items-center gap-2">
            <Activity size={16} className="text-neon-blue" />
            <h2 className="font-display font-semibold">Fitur Terpopuler (24 jam)</h2>
          </div>
          <div className="space-y-2 text-sm">
            {dashboard?.topFeaturesToday?.map((f) => (
              <div key={f.feature} className="flex justify-between border-b border-white/5 pb-2">
                <span className="text-white/70">{f.feature}</span>
                <span className="text-white/40">{f.total}</span>
              </div>
            ))}
            {(!dashboard || dashboard.topFeaturesToday.length === 0) && (
              <p className="text-white/40">Belum ada data penggunaan hari ini.</p>
            )}
          </div>
        </GlassCard>

        <p className="mt-4 text-xs text-white/30">
          Kelola user, API key, dan log sistem lebih lanjut lewat endpoint <code>/api/admin/*</code> (lihat backend/API.md).
        </p>
      </main>
    </>
  );
}
