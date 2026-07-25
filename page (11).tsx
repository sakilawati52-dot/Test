import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";

const SECTIONS = [
  { title: "Memulai", body: "Buat akun, pilih platform (Roblox/Minecraft), dan mulai dari AI Chat atau Code Generator sesuai kebutuhan." },
  { title: "AI Chat", body: "Percakapan streaming dengan dukungan markdown, blok kode dengan syntax highlight, tombol salin, regenerate, dan continue generation." },
  { title: "Code Generator", body: "Pilih tipe generator (LocalScript, Fabric Mod, dst), isi deskripsi kebutuhan, dan hasilnya langsung tampil di Monaco Editor." },
  { title: "Project Manager", body: "Kelola banyak project sekaligus: rename, hapus, export/import ZIP, auto-save, dan version history untuk rollback." },
  { title: "Template Library", body: "Jelajahi template siap pakai untuk UI, Inventory, Combat, NPC, Quest, DataStore, dan Plugin." },
  { title: "API Publik", body: "Integrasikan ScriptForge AI ke tools kamu sendiri lewat REST API dengan API key — lihat halaman API untuk detail endpoint." },
  { title: "Kebijakan Konten", body: "Permintaan yang bertujuan merusak, mencuri akun, melewati sistem keamanan, atau aktivitas ilegal akan ditolak otomatis." },
];

export default function DocsPage() {
  return (
    <>
      <Navbar title="Documentation" />
      <main className="mx-auto max-w-4xl px-4 py-6 md:px-8">
        <div className="space-y-4">
          {SECTIONS.map((s) => (
            <GlassCard key={s.title} className="p-5">
              <h2 className="font-display font-semibold text-neon-blue">{s.title}</h2>
              <p className="mt-1.5 text-sm text-white/60">{s.body}</p>
            </GlassCard>
          ))}
        </div>
      </main>
    </>
  );
}
