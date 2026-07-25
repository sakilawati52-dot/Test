"use client";

import { useEffect } from "react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { useAuthStore } from "@/lib/auth";
import { LogOut } from "lucide-react";

export default function SettingsPage() {
  const { user, fetchUser, logout } = useAuthStore();

  useEffect(() => { fetchUser(); }, [fetchUser]);

  return (
    <>
      <Navbar title="Settings" />
      <main className="mx-auto max-w-3xl px-4 py-6 md:px-8 space-y-6">
        <GlassCard className="p-5">
          <h2 className="font-display font-semibold mb-3">Profil</h2>
          <div className="space-y-2 text-sm">
            <p className="text-white/50">Username: <span className="text-white">{user?.username ?? "-"}</span></p>
            <p className="text-white/50">Email: <span className="text-white">{user?.email ?? "-"}</span></p>
            <p className="text-white/50">Plan: <span className="text-white capitalize">{user?.plan ?? "-"}</span></p>
          </div>
        </GlassCard>

        <GlassCard className="p-5">
          <h2 className="font-display font-semibold mb-3">Preferensi AI</h2>
          <label className="mb-1.5 block text-xs text-white/50">Provider AI default</label>
          <select className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2 text-sm">
            <option>Anthropic Claude</option>
            <option>OpenAI</option>
            <option>Gemini</option>
            <option>DeepSeek</option>
            <option>OpenRouter</option>
            <option>Ollama (lokal)</option>
          </select>
        </GlassCard>

        <button onClick={logout} className="focus-ring flex items-center gap-2 rounded-lg border border-red-400/30 px-4 py-2 text-sm text-red-300 hover:bg-red-400/10">
          <LogOut size={15} /> Keluar
        </button>
      </main>
    </>
  );
}
