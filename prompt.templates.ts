import { CORE_SAFETY_SYSTEM_PROMPT } from "../utils/safety";

export const ROBLOX_GENERATOR_TYPES = [
  "local_script", "script", "module_script", "plugin", "ui", "remote_event",
  "remote_function", "npc", "inventory", "quest", "shop", "combat", "datastore",
  "profile_service", "leaderboard", "saving_system", "animation", "vehicle",
  "tycoon", "simulator", "tower_defense", "fps", "racing", "obby",
  "convert_script", "fix_error", "explain_code", "optimize_script", "auto_documentation",
] as const;

export const MINECRAFT_GENERATOR_TYPES = [
  "fabric_mod", "forge_mod", "neoforge_mod", "spigot_plugin", "paper_plugin",
  "bukkit_plugin", "custom_block", "item", "weapon", "armor", "mob", "boss",
  "structure", "biome", "dimension", "gui", "command", "event", "recipe",
  "achievement", "particle", "world_generation", "config", "resource_pack",
  "datapack", "fix_error", "explain_code", "optimize_mod",
] as const;

export type RobloxGeneratorType = (typeof ROBLOX_GENERATOR_TYPES)[number];
export type MinecraftGeneratorType = (typeof MINECRAFT_GENERATOR_TYPES)[number];

const ROBLOX_LABELS: Record<RobloxGeneratorType, string> = {
  local_script: "LocalScript (client-side)",
  script: "Script (server-side)",
  module_script: "ModuleScript",
  plugin: "Plugin Roblox Studio",
  ui: "UI (ScreenGui/Frame) dengan layout modern",
  remote_event: "RemoteEvent beserta handler client & server",
  remote_function: "RemoteFunction beserta handler client & server",
  npc: "NPC dengan dialog & pathfinding dasar",
  inventory: "sistem Inventory",
  quest: "sistem Quest",
  shop: "sistem Shop/Toko",
  combat: "sistem Combat",
  datastore: "sistem DataStore (dengan retry & error handling)",
  profile_service: "integrasi ProfileService untuk penyimpanan data pemain",
  leaderboard: "Leaderboard (stats + papan peringkat)",
  saving_system: "sistem Saving/Loading data pemain",
  animation: "script Animation (AnimationController/Track)",
  vehicle: "sistem Vehicle (drivable)",
  tycoon: "sistem game Tycoon",
  simulator: "sistem game Simulator (clicker/collect)",
  tower_defense: "sistem game Tower Defense",
  fps: "sistem game FPS (shooting mechanic)",
  racing: "sistem game Racing",
  obby: "sistem game Obby (checkpoint & stage)",
  convert_script: "konversi script dari format/versi lain ke Luau modern",
  fix_error: "perbaikan error pada script yang diberikan",
  explain_code: "penjelasan detail baris-per-baris dari script yang diberikan",
  optimize_script: "optimasi performa script yang diberikan",
  auto_documentation: "dokumentasi otomatis (komentar + docblock) untuk script yang diberikan",
};

const MINECRAFT_LABELS: Record<MinecraftGeneratorType, string> = {
  fabric_mod: "mod Fabric (Java, Fabric API)",
  forge_mod: "mod Forge (Java)",
  neoforge_mod: "mod NeoForge (Java)",
  spigot_plugin: "plugin Spigot (Java, Bukkit API)",
  paper_plugin: "plugin Paper (Java, Paper API)",
  bukkit_plugin: "plugin Bukkit (Java)",
  custom_block: "Custom Block",
  item: "Custom Item",
  weapon: "Custom Weapon",
  armor: "Custom Armor set",
  mob: "Custom Mob/Entity",
  boss: "Custom Boss (dengan fase & attack pattern)",
  structure: "Custom Structure (world generation)",
  biome: "Custom Biome",
  dimension: "Custom Dimension",
  gui: "Custom GUI/Inventory menu",
  command: "Custom Command",
  event: "Event Listener",
  recipe: "Custom Crafting Recipe",
  achievement: "Custom Achievement/Advancement",
  particle: "Custom Particle Effect",
  world_generation: "logic World Generation",
  config: "sistem Config (file konfigurasi mod/plugin)",
  resource_pack: "Resource Pack (struktur + contoh asset json)",
  datapack: "Datapack (struktur + contoh function/json)",
  fix_error: "perbaikan error pada kode yang diberikan",
  explain_code: "penjelasan detail dari kode yang diberikan",
  optimize_mod: "optimasi performa mod/plugin yang diberikan",
};

interface BuildPromptInput {
  platform: "roblox" | "minecraft";
  type: RobloxGeneratorType | MinecraftGeneratorType;
  description: string;
  existingCode?: string;
  targetLoader?: string; // fabric | forge | neoforge | spigot | paper | bukkit (untuk minecraft)
  targetVersion?: string; // versi Roblox API / Minecraft (mis. 1.21)
}

export function buildGeneratorPrompt(input: BuildPromptInput): { system: string; user: string } {
  const label =
    input.platform === "roblox"
      ? ROBLOX_LABELS[input.type as RobloxGeneratorType]
      : MINECRAFT_LABELS[input.type as MinecraftGeneratorType];

  const langNote =
    input.platform === "roblox"
      ? "Gunakan Luau modern (typed, best practice Roblox: services via game:GetService, no global pollution)."
      : "Gunakan Java modern sesuai konvensi platform target, dengan struktur project (mod id, package) yang jelas.";

  const system = `${CORE_SAFETY_SYSTEM_PROMPT}

Tugas spesifik: buatkan ${label} untuk platform ${input.platform === "roblox" ? "Roblox" : "Minecraft"}.
${langNote}
Sertakan komentar yang jelas, penanganan error yang wajar, dan ikuti best practice performa & keamanan platform.
Jika ada bagian yang butuh asumsi (nama variable, ID asset, dsb.), buat asumsi yang masuk akal dan sebutkan secara singkat.
Format jawaban:
1. Blok kode lengkap (dengan penanda bahasa yang benar untuk syntax highlighting).
2. Penjelasan singkat (maks. 5 poin) tentang cara kerja & cara pakainya.`;

  const parts = [`Deskripsi kebutuhan: ${input.description}`];
  if (input.targetLoader) parts.push(`Target loader/platform: ${input.targetLoader}`);
  if (input.targetVersion) parts.push(`Target versi: ${input.targetVersion}`);
  if (input.existingCode) parts.push(`Kode yang sudah ada (untuk direferensikan/diperbaiki):\n\`\`\`\n${input.existingCode}\n\`\`\``);

  return { system, user: parts.join("\n") };
}

export function buildChatSystemPrompt(): string {
  return CORE_SAFETY_SYSTEM_PROMPT;
}
