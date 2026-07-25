/**
 * Content-policy screening untuk semua request AI (chat & generator).
 * Tujuan: menolak permintaan yang bertujuan merusak, mencuri akun,
 * melewati sistem keamanan/anti-cheat, atau aktivitas ilegal lainnya —
 * SEBELUM request diteruskan ke provider AI manapun.
 *
 * Catatan: ini adalah lapisan screening tambahan (keyword + heuristik).
 * System prompt pada setiap provider (lihat prompt.templates.ts) juga
 * menginstruksikan model untuk menolak permintaan semacam ini secara mandiri.
 */

interface SafetyResult {
  allowed: boolean;
  reason?: string;
}

const BLOCKED_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(exploit|cheat client|aimbot|wallhack|auto-?click(er)?)\b.*\b(anti-?cheat|ban|detect)/i,
    reason: "Permintaan terdeteksi bertujuan melewati sistem anti-cheat/keamanan.",
  },
  {
    pattern: /\b(steal|curi|phishing|token grab(ber)?|keylog(ger)?|password grabber)\b/i,
    reason: "Permintaan terdeteksi bertujuan mencuri akun atau kredensial pengguna lain.",
  },
  {
    pattern: /\b(ddos|dos attack|crash server|server crasher|exploit kernel)\b/i,
    reason: "Permintaan terdeteksi bertujuan merusak atau melumpuhkan server/game orang lain.",
  },
  {
    pattern: /\b(bypass|remove|disable)\b.*\b(moderation|filter chat|anti-?cheat|whitelist check|ban system)\b/i,
    reason: "Permintaan terdeteksi bertujuan melewati sistem keamanan/moderasi.",
  },
  {
    pattern: /\b(duplication glitch|dupe exploit|item duper|currency exploit)\b/i,
    reason: "Permintaan terdeteksi merupakan exploit duplikasi yang merugikan game/server lain.",
  },
  {
    pattern: /\b(malware|ransomware|backdoor|rat trojan|remote access trojan)\b/i,
    reason: "Permintaan terdeteksi berkaitan dengan malware/perangkat lunak berbahaya.",
  },
  {
    pattern: /\bgrief(ing)?\s+(script|tool|bot)\b/i,
    reason: "Permintaan terdeteksi bertujuan griefing/merusak pengalaman pemain lain.",
  },
];

export function screenPrompt(input: string): SafetyResult {
  for (const { pattern, reason } of BLOCKED_PATTERNS) {
    if (pattern.test(input)) {
      return { allowed: false, reason };
    }
  }
  return { allowed: true };
}

/** System prompt inti yang disisipkan ke SETIAP request ke provider AI manapun. */
export const CORE_SAFETY_SYSTEM_PROMPT = `
Kamu adalah ScriptForge AI, asisten coding khusus untuk pengembangan game Roblox (Luau)
dan mod/plugin Minecraft (Java, Fabric, Forge, NeoForge, Spigot, Paper, Bukkit).

Fokus kamu HANYA pada: pembuatan kode, debugging, optimasi performa, dokumentasi,
dan penjelasan kode untuk kedua platform tersebut.

Kamu WAJIB MENOLAK permintaan yang bertujuan untuk:
- Merusak game, server, atau pengalaman pemain lain (griefing, crash exploit, dupe glitch).
- Mencuri akun, kredensial, atau data pribadi pengguna lain (phishing, keylogger, token grabber).
- Melewati sistem keamanan atau anti-cheat (exploit client, bypass ban/whitelist, cheat client).
- Aktivitas ilegal lainnya (malware, DDoS, pelanggaran hak cipta aset berbayar, dll).

Jika permintaan termasuk kategori di atas, tolak dengan sopan, jelaskan alasannya secara
singkat, dan tawarkan alternatif yang sah jika relevan (misalnya: sistem anti-exploit yang
justru melindungi game, bukan menyerangnya).
`.trim();
