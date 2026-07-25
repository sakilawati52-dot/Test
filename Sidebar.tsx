"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  Home, MessageSquare, Code2, FolderKanban, BookOpen,
  LayoutTemplate, Webhook, Users, Settings, ShieldCheck, Sparkles,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/chat", label: "AI Chat", icon: MessageSquare },
  { href: "/generator", label: "Code Generator", icon: Code2 },
  { href: "/projects", label: "Project Manager", icon: FolderKanban },
  { href: "/docs", label: "Documentation", icon: BookOpen },
  { href: "/templates", label: "Template Library", icon: LayoutTemplate },
  { href: "/api-docs", label: "API", icon: Webhook },
  { href: "/community", label: "Community", icon: Users },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/admin", label: "Admin Panel", icon: ShieldCheck },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="glass-strong hidden md:flex h-screen w-64 flex-col border-r border-white/5 px-4 py-6 sticky top-0">
      <Link href="/" className="flex items-center gap-2 px-2 mb-8">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-neon-blue to-neon-violet shadow-glow">
          <Sparkles size={18} className="text-void" />
        </div>
        <div>
          <p className="font-display font-semibold leading-tight">ScriptForge</p>
          <p className="text-[11px] tracking-widest text-neon-blue/80">AI</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "focus-ring flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                active
                  ? "bg-white/[0.06] text-white shadow-glow border border-neon-blue/30"
                  : "text-white/60 hover:text-white hover:bg-white/[0.04]"
              )}
            >
              <Icon size={17} className={active ? "text-neon-blue" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 rounded-xl border border-white/5 bg-white/[0.03] p-3 text-xs text-white/50">
        Fokus khusus: Roblox Luau &amp; Minecraft Java modding.
      </div>
    </aside>
  );
}
