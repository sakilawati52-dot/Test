import { io, Socket } from "socket.io-client";

let socket: Socket | null = null;

/** Inisialisasi koneksi socket sekali per sesi browser, reuse di seluruh app. */
export function getSocket(accessToken: string): Socket {
  if (socket && socket.connected) return socket;

  socket = io(process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000", {
    auth: { token: accessToken },
    withCredentials: true,
    transports: ["websocket"],
  });

  return socket;
}

export function disconnectSocket() {
  socket?.disconnect();
  socket = null;
}
