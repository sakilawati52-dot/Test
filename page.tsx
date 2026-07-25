import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import { Users, MessageCircle, Star } from "lucide-react";

export default function CommunityPage() {
  return (
    <>
      <Navbar title="Community" />
      <main className="mx-auto max-w-5xl px-4 py-6 md:px-8">
        <GlassCard className="mb-6 flex items-center gap-4 p-6">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-neon-violet/15 text-neon-violet"><Users size={22} /></div>
          <div>
            <h2 className="font-display font-semibold">Komunitas ScriptForge AI</h2>
            <p className="text-sm text-white/60">Bagikan template, diskusikan sistem game, dan bantu developer lain.</p>
          </div>
        </GlassCard>

        <div className="grid gap-4 md:grid-cols-2">
          <GlassCard className="p-5">
            <MessageCircle className="mb-2 text-neon-blue" size={18} />
            <h3 className="font-display font-medium">Forum Diskusi</h3>
            <p className="mt-1 text-sm text-white/50">Tanya-jawab seputar Luau, Java modding, dan arsitektur sistem game.</p>
          </GlassCard>
          <GlassCard className="p-5">
            <Star className="mb-2 text-neon-violet" size={18} />
            <h3 className="font-display font-medium">Template Populer</h3>
            <p className="mt-1 text-sm text-white/50">Lihat template dengan unduhan terbanyak dari komunitas di Template Library.</p>
          </GlassCard>
        </div>
      </main>
    </>
  );
}
