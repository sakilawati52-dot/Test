import type { Metadata } from "next";
import "./globals.css";
import AnimatedBackground from "@/components/AnimatedBackground";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "ScriptForge AI — Roblox & Minecraft Coding Assistant",
  description:
    "AI coding assistant khusus untuk developer Roblox (Luau) dan Minecraft (Java, Fabric, Forge, NeoForge, Spigot, Paper, Bukkit).",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="dark">
      <body className="font-body">
        <AnimatedBackground />
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex-1 min-w-0">{children}</div>
        </div>
      </body>
    </html>
  );
}
