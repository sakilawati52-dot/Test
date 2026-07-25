"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, Github, Chrome } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { useAuthStore } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuthStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      router.push("/chat");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Login gagal.");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <GlassCard strong glowColor="blue" className="w-full max-w-sm p-7">
        <div className="mb-6 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-neon-blue to-neon-violet">
            <Sparkles size={18} className="text-void" />
          </div>
          <p className="font-display font-semibold">ScriptForge AI</p>
        </div>

        <h1 className="mb-1 font-display text-xl font-semibold">Masuk ke akunmu</h1>
        <p className="mb-6 text-sm text-white/50">Lanjutkan membangun script Roblox dan mod Minecraft.</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email" className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2.5 text-sm"
          />
          <input
            type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="Password" className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2.5 text-sm"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button type="submit" className="focus-ring w-full rounded-lg bg-gradient-to-r from-neon-blue to-neon-violet py-2.5 text-sm font-medium text-void shadow-glow">
            Masuk
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-white/30">
          <div className="h-px flex-1 bg-white/10" /> atau <div className="h-px flex-1 bg-white/10" />
        </div>

        <div className="space-y-2">
          <a href="/api/auth/google" className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm hover:bg-white/5">
            <Chrome size={15} /> Lanjutkan dengan Google
          </a>
          <a href="/api/auth/github" className="focus-ring flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 py-2.5 text-sm hover:bg-white/5">
            <Github size={15} /> Lanjutkan dengan GitHub
          </a>
        </div>

        <p className="mt-6 text-center text-xs text-white/40">
          Belum punya akun? <Link href="/register" className="text-neon-blue hover:underline">Daftar</Link>
        </p>
      </GlassCard>
    </main>
  );
}
