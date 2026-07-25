"use client";

import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { Copy, RotateCcw, ChevronsRight } from "lucide-react";
import clsx from "clsx";
import { useState } from "react";

interface ChatMessageProps {
  role: "user" | "assistant";
  content: string;
  onRegenerate?: () => void;
  onContinue?: () => void;
}

export default function ChatMessage({ role, content, onRegenerate, onContinue }: ChatMessageProps) {
  const [copied, setCopied] = useState(false);
  const isUser = role === "user";

  function copyAll() {
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className={clsx("flex w-full", isUser ? "justify-end" : "justify-start")}>
      <div
        className={clsx(
          "max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
          isUser ? "bg-gradient-to-br from-neon-blue/20 to-neon-violet/20 border border-neon-blue/20" : "glass"
        )}
      >
        <ReactMarkdown
          components={{
            code({ className, children, ...props }: any) {
              const match = /language-(\w+)/.exec(className || "");
              return match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus as any}
                  language={match[1]}
                  PreTag="div"
                  customStyle={{ borderRadius: 10, fontSize: 12.5, margin: "8px 0" }}
                >
                  {String(children).replace(/\n$/, "")}
                </SyntaxHighlighter>
              ) : (
                <code className="rounded bg-white/10 px-1.5 py-0.5 text-[13px]" {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {content}
        </ReactMarkdown>

        {!isUser && (
          <div className="mt-2 flex gap-1 border-t border-white/5 pt-2">
            <button onClick={copyAll} className="focus-ring flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/50 hover:bg-white/5 hover:text-white">
              <Copy size={13} /> {copied ? "Disalin" : "Salin"}
            </button>
            {onRegenerate && (
              <button onClick={onRegenerate} className="focus-ring flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/50 hover:bg-white/5 hover:text-white">
                <RotateCcw size={13} /> Regenerate
              </button>
            )}
            {onContinue && (
              <button onClick={onContinue} className="focus-ring flex items-center gap-1 rounded-md px-2 py-1 text-xs text-white/50 hover:bg-white/5 hover:text-white">
                <ChevronsRight size={13} /> Lanjutkan
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
