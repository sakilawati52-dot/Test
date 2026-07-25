"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Plus, History } from "lucide-react";
import Navbar from "@/components/Navbar";
import GlassCard from "@/components/GlassCard";
import ChatMessage from "@/components/ChatMessage";
import { api } from "@/lib/api";
import { getSocket } from "@/lib/socket";

interface Msg { role: "user" | "assistant"; content: string }

const PROVIDERS = ["anthropic", "openai", "gemini", "deepseek", "openrouter", "ollama"] as const;

export default function ChatPage() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [provider, setProvider] = useState<(typeof PROVIDERS)[number]>("anthropic");
  const [streaming, setStreaming] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function ensureSession() {
    if (sessionId) return sessionId;
    const { data } = await api.post("/api/chat/sessions", { title: "New chat", provider });
    setSessionId(data.session.id);
    return data.session.id as string;
  }

  async function sendMessage() {
    if (!input.trim() || streaming) return;
    const content = input.trim();
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);
    setStreaming(true);

    const sid = await ensureSession();
    await api.post(`/api/chat/sessions/${sid}/messages`, { content });

    // NOTE: token socket idealnya diambil dari refresh endpoint khusus socket-auth;
    // di sini kita gunakan placeholder — lihat lib/socket.ts untuk titik ekstensi.
    const socket = getSocket("access-token-placeholder");
    const history = [...messages, { role: "user" as const, content }];

    setMessages((m) => [...m, { role: "assistant", content: "" }]);

    socket.emit("chat:message", { sessionId: sid, provider, history });

    socket.off("chat:token").on("chat:token", ({ token }: { token: string }) => {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: copy[copy.length - 1].content + token };
        return copy;
      });
    });

    socket.off("chat:done").on("chat:done", () => setStreaming(false));
    socket.off("chat:blocked").on("chat:blocked", ({ reason }: { reason: string }) => {
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", content: `⚠️ ${reason}` };
        return copy;
      });
      setStreaming(false);
    });
    socket.off("chat:error").on("chat:error", () => setStreaming(false));
  }

  return (
    <>
      <Navbar title="AI Chat" />
      <main className="mx-auto flex h-[calc(100vh-64px)] max-w-4xl flex-col px-4 py-6 md:px-8">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-2">
            <button onClick={() => { setSessionId(null); setMessages([]); }} className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5">
              <Plus size={13} /> Chat baru
            </button>
            <button className="focus-ring flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5">
              <History size={13} /> Riwayat
            </button>
          </div>
          <select
            value={provider}
            onChange={(e) => setProvider(e.target.value as any)}
            className="focus-ring rounded-lg border border-white/10 bg-panel px-3 py-1.5 text-xs text-white/70"
          >
            {PROVIDERS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto pb-4">
          {messages.length === 0 && (
            <GlassCard className="p-6 text-sm text-white/50">
              Tanyakan apa saja seputar script Roblox atau mod Minecraft — mulai dari generate kode, fix error, sampai penjelasan logika.
            </GlassCard>
          )}
          {messages.map((m, i) => (
            <ChatMessage key={i} role={m.role} content={m.content || "▌"} />
          ))}
          <div ref={bottomRef} />
        </div>

        <GlassCard className="flex items-end gap-2 p-3">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
            placeholder="Tulis pertanyaan atau kebutuhan script kamu..."
            rows={1}
            className="focus-ring max-h-32 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white placeholder:text-white/30 focus:outline-none"
          />
          <button
            onClick={sendMessage}
            disabled={streaming}
            className="focus-ring grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-neon-blue to-neon-violet text-void disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </GlassCard>
      </main>
    </>
  );
}
