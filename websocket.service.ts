import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { verifyAccessToken } from "../utils/jwt";
import { env } from "../config/env";
import { streamChatCompletion, type AiProvider, type ChatTurn } from "./aiProvider.service";
import { buildChatSystemPrompt } from "./prompt.templates";
import { screenPrompt } from "../utils/safety";
import { query } from "../db/pool";

interface AuthedSocket extends Socket {
  userId?: string;
}

export function initWebSocket(server: HttpServer) {
  const io = new SocketIOServer(server, {
    cors: { origin: env.CLIENT_URL, credentials: true },
  });

  io.use((socket: AuthedSocket, next) => {
    const token = socket.handshake.auth?.token as string | undefined;
    if (!token) return next(new Error("Autentikasi diperlukan."));
    try {
      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      next();
    } catch {
      next(new Error("Token tidak valid."));
    }
  });

  io.on("connection", (socket: AuthedSocket) => {
    console.log(`🔌 Socket terhubung: user ${socket.userId}`);

    socket.on("chat:message", async (payload: {
      sessionId: string;
      provider: AiProvider;
      history: ChatTurn[];
    }) => {
      const lastUserMessage = payload.history[payload.history.length - 1]?.content ?? "";
      const screening = screenPrompt(lastUserMessage);

      if (!screening.allowed) {
        socket.emit("chat:blocked", { reason: screening.reason });
        return;
      }

      const system = buildChatSystemPrompt();
      let assistantText = "";

      await streamChatCompletion(payload.provider, system, payload.history, {
        onToken: (token) => {
          assistantText += token;
          socket.emit("chat:token", { sessionId: payload.sessionId, token });
        },
        onDone: async (full) => {
          socket.emit("chat:done", { sessionId: payload.sessionId, full });
          try {
            await query(
              `INSERT INTO chat_messages (session_id, role, content) VALUES ($1, 'assistant', $2)`,
              [payload.sessionId, full || assistantText]
            );
          } catch (err) {
            console.error("Gagal menyimpan chat message:", err);
          }
        },
        onError: (err) => {
          socket.emit("chat:error", { sessionId: payload.sessionId, message: err.message });
        },
      });
    });

    socket.on("disconnect", () => {
      console.log(`🔌 Socket terputus: user ${socket.userId}`);
    });
  });

  return io;
}
