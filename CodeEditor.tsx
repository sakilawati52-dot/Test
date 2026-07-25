"use client";

import Editor, { OnMount } from "@monaco-editor/react";
import { useRef } from "react";

interface CodeEditorProps {
  value: string;
  language?: string;
  onChange?: (value: string) => void;
  height?: string;
  readOnly?: boolean;
}

/**
 * Wrapper Monaco Editor — auto-complete, error markers, dan formatting bawaan
 * Monaco sudah aktif secara default untuk bahasa yang didukung (lua via
 * extension dasar, java, javascript/typescript, json).
 */
export default function CodeEditor({
  value,
  language = "lua",
  onChange,
  height = "480px",
  readOnly = false,
}: CodeEditorProps) {
  const editorRef = useRef<any>(null);

  const handleMount: OnMount = (editor) => {
    editorRef.current = editor;
  };

  return (
    <div className="overflow-hidden rounded-xl border border-white/10">
      <Editor
        height={height}
        language={language}
        value={value}
        theme="vs-dark"
        onChange={(v) => onChange?.(v ?? "")}
        onMount={handleMount}
        options={{
          fontFamily: "JetBrains Mono, monospace",
          fontSize: 13.5,
          minimap: { enabled: false },
          readOnly,
          wordWrap: "on",
          automaticLayout: true,
          padding: { top: 16 },
          scrollBeyondLastLine: false,
          formatOnPaste: true,
          formatOnType: true,
          suggestOnTriggerCharacters: true,
        }}
      />
    </div>
  );
}
