"use client";

import { Menu, Bell, User } from "lucide-react";

export default function Navbar({ title }: { title: string }) {
  return (
    <header className="glass sticky top-0 z-20 flex items-center justify-between border-b border-white/5 px-4 py-3 md:px-8">
      <div className="flex items-center gap-3">
        <button className="focus-ring rounded-lg p-2 text-white/70 hover:bg-white/5 md:hidden" aria-label="Buka menu">
          <Menu size={20} />
        </button>
        <h1 className="font-display text-lg font-semibold">{title}</h1>
      </div>
      <div className="flex items-center gap-3">
        <button className="focus-ring rounded-lg p-2 text-white/60 hover:bg-white/5 hover:text-white" aria-label="Notifikasi">
          <Bell size={18} />
        </button>
        <button className="focus-ring flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm hover:bg-white/[0.08]">
          <User size={16} />
          Akun
        </button>
      </div>
    </header>
  );
}
