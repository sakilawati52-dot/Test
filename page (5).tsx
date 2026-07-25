"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import GlassCard from "@/components/GlassCard";
import { useAuthStore } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuthStore();
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await register(email, username, password);
      router.push("/chat");
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Registrasi gagal.");
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4">
      <GlassCard strong glowColor="violet" className="w-full max-w-sm p-7">
        <div className="mb-6 flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-neon-blue to-neon-violet">
            <Sparkles size={18} className="text-void" />
          </div>
          <p className="font-display font-semibold">ScriptForge AI</p>
        </div>

        <h1 className="mb-1 font-display text-xl font-semibold">Buat akun baru</h1>
        <p className="mb-6 text-sm text-white/50">Gratis untuk mulai generate script pertamamu.</p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            required value={username} onChange={(e) => setUsername(e.target.value)}
            placeholder="Username" className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2.5 text-sm"
          />
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email" className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2.5 text-sm"
          />
          <input
            type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)}
            placeholder="Password (min. 8 karakter)" className="focus-ring w-full rounded-lg border border-white/10 bg-panel px-3 py-2.5 text-sm"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button type="submit" className="focus-ring w-full rounded-lg bg-gradient-to-r from-neon-blue to-neon-violet py-2.5 text-sm font-medium text-void shadow-glow">
            Daftar
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-white/40">
          Sudah punya akun? <Link href="/login" className="text-neon-blue hover:underline">Masuk</Link>
        </p>
      </GlassCard>
    </main>
  );
}
