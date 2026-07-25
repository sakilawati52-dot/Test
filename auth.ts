import { create } from "zustand";
import { api } from "./api";

interface User {
  id: string;
  email: string;
  username: string;
  role: string;
  plan: string;
  avatar_url?: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  fetchUser: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  fetchUser: async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      set({ user: data.user, loading: false });
    } catch {
      set({ user: null, loading: false });
    }
  },

  login: async (email, password) => {
    await api.post("/api/auth/login", { email, password });
    const { data } = await api.get("/api/auth/me");
    set({ user: data.user });
  },

  register: async (email, username, password) => {
    await api.post("/api/auth/register", { email, username, password });
    const { data } = await api.get("/api/auth/me");
    set({ user: data.user });
  },

  logout: async () => {
    await api.post("/api/auth/logout");
    set({ user: null });
  },
}));
