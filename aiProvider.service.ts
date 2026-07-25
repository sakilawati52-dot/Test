import axios from "axios";
import { env } from "../config/env";

export type AiProvider = "openai" | "anthropic" | "gemini" | "deepseek" | "openrouter" | "ollama";

export interface ChatTurn {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface StreamChunkHandler {
  onToken: (token: string) => void;
  onDone: (fullText: string, usage?: { promptTokens: number; completionTokens: number }) => void;
  onError: (err: Error) => void;
}

const PROVIDER_ORDER: AiProvider[] = ["anthropic", "openai", "gemini", "deepseek", "openrouter", "ollama"];

function providerHasKey(p: AiProvider): boolean {
  switch (p) {
    case "openai": return !!env.OPENAI_API_KEY;
    case "anthropic": return !!env.ANTHROPIC_API_KEY;
    case "gemini": return !!env.GEMINI_API_KEY;
    case "deepseek": return !!env.DEEPSEEK_API_KEY;
    case "openrouter": return !!env.OPENROUTER_API_KEY;
    case "ollama": return !!env.OLLAMA_BASE_URL;
    default: return false;
  }
}

/** Urutan fallback: provider yang diminta dulu, lalu sisanya yang punya API key. */
function resolveFallbackOrder(preferred: AiProvider): AiProvider[] {
  const rest = PROVIDER_ORDER.filter((p) => p !== preferred && providerHasKey(p));
  return [preferred, ...rest].filter(providerHasKey);
}

/**
 * Streaming chat completion dengan fallback otomatis antar provider.
 * Setiap provider diimplementasikan sebagai fungsi terpisah di bawah agar
 * mudah ditambah/diubah tanpa menyentuh logic pemanggil.
 */
export async function streamChatCompletion(
  provider: AiProvider,
  system: string,
  messages: ChatTurn[],
  handlers: StreamChunkHandler
): Promise<void> {
  const order = resolveFallbackOrder(provider);
  let lastError: Error | null = null;

  for (const p of order) {
    try {
      await streamFromProvider(p, system, messages, handlers);
      return; // sukses, hentikan fallback loop
    } catch (err: any) {
      lastError = err;
      console.warn(`[AI] Provider ${p} gagal, mencoba fallback berikutnya...`, err?.message);
      continue;
    }
  }

  handlers.onError(lastError ?? new Error("Semua provider AI gagal atau tidak dikonfigurasi."));
}

async function streamFromProvider(
  provider: AiProvider,
  system: string,
  messages: ChatTurn[],
  handlers: StreamChunkHandler
): Promise<void> {
  switch (provider) {
    case "anthropic":
      return streamAnthropic(system, messages, handlers);
    case "openai":
      return streamOpenAiCompatible(
        "https://api.openai.com/v1/chat/completions",
        env.OPENAI_API_KEY,
        "gpt-4o",
        system,
        messages,
        handlers
      );
    case "deepseek":
      return streamOpenAiCompatible(
        "https://api.deepseek.com/chat/completions",
        env.DEEPSEEK_API_KEY,
        "deepseek-coder",
        system,
        messages,
        handlers
      );
    case "openrouter":
      return streamOpenAiCompatible(
        "https://openrouter.ai/api/v1/chat/completions",
        env.OPENROUTER_API_KEY,
        "anthropic/claude-3.5-sonnet",
        system,
        messages,
        handlers
      );
    case "ollama":
      return streamOllama(system, messages, handlers);
    case "gemini":
      return streamGemini(system, messages, handlers);
    default:
      throw new Error(`Provider tidak dikenal: ${provider}`);
  }
}

/** ── Anthropic (Claude) ─────────────────────────────────── */
async function streamAnthropic(system: string, messages: ChatTurn[], handlers: StreamChunkHandler) {
  const response = await axios.post(
    "https://api.anthropic.com/v1/messages",
    {
      model: "claude-sonnet-4-6",
      max_tokens: 4096,
      system,
      stream: true,
      messages: messages.map((m) => ({ role: m.role === "system" ? "user" : m.role, content: m.content })),
    },
    {
      headers: {
        "x-api-key": env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      responseType: "stream",
    }
  );

  let full = "";
  await pipeSse(response.data, (event) => {
    if (event.type === "content_block_delta" && event.delta?.text) {
      full += event.delta.text;
      handlers.onToken(event.delta.text);
    }
    if (event.type === "message_stop") {
      handlers.onDone(full);
    }
  });
}

/** ── OpenAI-compatible (OpenAI, DeepSeek, OpenRouter) ──────── */
async function streamOpenAiCompatible(
  url: string,
  apiKey: string,
  model: string,
  system: string,
  messages: ChatTurn[],
  handlers: StreamChunkHandler
) {
  const response = await axios.post(
    url,
    {
      model,
      stream: true,
      messages: [{ role: "system", content: system }, ...messages],
    },
    {
      headers: { Authorization: `Bearer ${apiKey}`, "content-type": "application/json" },
      responseType: "stream",
    }
  );

  let full = "";
  await pipeSse(response.data, (event) => {
    const token = event.choices?.[0]?.delta?.content;
    if (token) {
      full += token;
      handlers.onToken(token);
    }
    if (event.choices?.[0]?.finish_reason) {
      handlers.onDone(full);
    }
  });
}

/** ── Google Gemini ─────────────────────────────────────────── */
async function streamGemini(system: string, messages: ChatTurn[], handlers: StreamChunkHandler) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:streamGenerateContent?key=${env.GEMINI_API_KEY}&alt=sse`;
  const response = await axios.post(
    url,
    {
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
    },
    { responseType: "stream" }
  );

  let full = "";
  await pipeSse(response.data, (event) => {
    const token = event.candidates?.[0]?.content?.parts?.[0]?.text;
    if (token) {
      full += token;
      handlers.onToken(token);
    }
  });
  handlers.onDone(full);
}

/** ── Ollama (model lokal) ──────────────────────────────────── */
async function streamOllama(system: string, messages: ChatTurn[], handlers: StreamChunkHandler) {
  const response = await axios.post(
    `${env.OLLAMA_BASE_URL}/api/chat`,
    {
      model: "codellama",
      stream: true,
      messages: [{ role: "system", content: system }, ...messages],
    },
    { responseType: "stream" }
  );

  let full = "";
  response.data.on("data", (chunk: Buffer) => {
    const lines = chunk.toString().split("\n").filter(Boolean);
    for (const line of lines) {
      try {
        const json = JSON.parse(line);
        const token = json.message?.content;
        if (token) {
          full += token;
          handlers.onToken(token);
        }
        if (json.done) handlers.onDone(full);
      } catch {
        /* abaikan baris parsial */
      }
    }
  });

  return new Promise<void>((resolve, reject) => {
    response.data.on("end", resolve);
    response.data.on("error", reject);
  });
}

/** Helper generik untuk parsing Server-Sent Events stream (format `data: {...}`). */
function pipeSse(stream: NodeJS.ReadableStream, onEvent: (json: any) => void): Promise<void> {
  return new Promise((resolve, reject) => {
    let buffer = "";
    stream.on("data", (chunk: Buffer) => {
      buffer += chunk.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim();
        if (data === "[DONE]") continue;
        try {
          onEvent(JSON.parse(data));
        } catch {
          /* abaikan chunk parsial */
        }
      }
    });
    stream.on("end", resolve);
    stream.on("error", reject);
  });
}
