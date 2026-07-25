# ⚡ ScriptForge AI

**ScriptForge AI** adalah AI coding assistant full-stack yang dikhususkan untuk developer **Roblox (Luau)** dan **Minecraft (Java, Fabric, Forge, NeoForge, Spigot, Paper, Bukkit)**. Platform ini membantu generate script, debug, optimasi, dokumentasi, dan menjelaskan kode — dengan filter keamanan bawaan yang menolak permintaan kode berbahaya (cheat/exploit, pencurian akun, bypass anti-cheat, aktivitas ilegal).

---

## ✨ Fitur Utama

- **AI Chat** — streaming response, markdown + syntax highlight, copy/regenerate/continue, riwayat prompt.
- **Code Generator** — 29 jenis generator Roblox (LocalScript, ModuleScript, Plugin, DataStore, Tycoon, dst) + 28 jenis generator Minecraft (Fabric/Forge/NeoForge Mod, Spigot/Paper/Bukkit Plugin, Custom Block, Mob, Datapack, dst).
- **Project Manager** — buat/rename/hapus project, export/import ZIP, auto-save, version history.
- **Monaco Editor** — multi-tab, file explorer, auto-complete, deteksi error, formatting, saran AI inline.
- **Template Library** — template siap pakai untuk kedua platform.
- **Multi-provider AI** — OpenAI, Anthropic Claude, Google Gemini, DeepSeek, OpenRouter, dan model lokal via Ollama (fallback otomatis antar provider).
- **Admin Panel** — dashboard, manajemen user, AI usage analytics, API key management, logs.
- **REST API publik** — dengan API key, rate limiting, dan dokumentasi interaktif.
- **Auth** — JWT + OAuth Google/GitHub.
- **Keamanan** — Helmet, CSRF, XSS sanitization, parameterized SQL, rate limiter, validasi input (Zod), enkripsi API key di database.

## 🧱 Tech Stack

| Layer | Teknologi |
|---|---|
| Frontend | Next.js 14 (App Router), React 18, TypeScript, TailwindCSS, Framer Motion, Monaco Editor |
| Backend | Node.js, Express, TypeScript, Socket.IO (WebSocket) |
| Database | PostgreSQL |
| Cache | Redis |
| Auth | JWT (access + refresh), OAuth2 (Google, GitHub) |
| AI Providers | OpenAI, Anthropic, Gemini, DeepSeek, OpenRouter, Ollama |
| Infra | Docker + docker-compose |

## 📁 Struktur Folder

```
scriptforge-ai/
├── frontend/                # Next.js app
│   ├── app/                 # Halaman (Home, Chat, Generator, Projects, Docs, Templates, API, Community, Settings, Admin, Login)
│   ├── components/          # Sidebar, Navbar, Monaco wrapper, Chat bubble, Glass card, dst
│   └── lib/                 # API client, auth helper, socket client
├── backend/                 # Express API server
│   └── src/
│       ├── config/          # Env & app config
│       ├── db/              # Pool koneksi + schema.sql + migrations
│       ├── middleware/      # auth, security, validation, rate-limit
│       ├── routes/          # auth, chat, generator, projects, templates, admin, api-keys
│       ├── services/        # AI provider abstraction, prompt templates, safety filter, websocket, cache
│       └── utils/           # jwt, logger, safety
├── docker/                  # Dockerfile frontend & backend
├── docker-compose.yml
└── .env.example
```

## 🚀 Menjalankan Secara Lokal

### 1. Prasyarat
- Node.js ≥ 18
- PostgreSQL ≥ 14 (atau gunakan Docker)
- Redis ≥ 6 (atau gunakan Docker)

### 2. Clone & install

```bash
# Backend
cd backend
cp .env.example .env   # isi kredensial database, JWT secret, API key provider AI, dst
npm install
npm run db:migrate      # menjalankan schema.sql ke database
npm run dev              # server jalan di http://localhost:4000

# Frontend (terminal terpisah)
cd frontend
cp .env.example .env.local
npm install
npm run dev              # app jalan di http://localhost:3000
```

### 3. Menjalankan via Docker (disarankan)

```bash
docker compose up --build
```

Ini akan menjalankan: `frontend` (port 3000), `backend` (port 4000), `postgres` (port 5432), `redis` (port 6379).

## 🔑 Konfigurasi Provider AI

Isi minimal **satu** provider di `.env` backend. Sistem otomatis fallback ke provider berikutnya jika salah satu gagal/limit:

```
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
DEEPSEEK_API_KEY=
OPENROUTER_API_KEY=
OLLAMA_BASE_URL=http://localhost:11434
DEFAULT_AI_PROVIDER=anthropic
```

## 🛡️ Kebijakan Konten AI

Setiap request generator & chat melewati `src/services/prompt.templates.ts` + `src/utils/safety.ts`, yang secara eksplisit menolak permintaan yang bertujuan untuk:
- Merusak game/server orang lain (griefing, crash exploit)
- Mencuri akun/kredensial (phishing, keylogger, token grabber)
- Melewati sistem anti-cheat/keamanan (exploit, cheat client, bypass ban)
- Aktivitas ilegal lainnya (DDoS, malware, dsb.)

Model AI diinstruksikan lewat system prompt untuk hanya fokus pada pembuatan game/mod yang sah — dan backend melakukan keyword+intent screening tambahan sebelum request diteruskan ke provider AI.

## 📚 Dokumentasi API

Lihat halaman **/api-docs** di aplikasi, atau `backend/API.md` untuk daftar endpoint lengkap.

## 🗄️ Database Schema

Lihat `backend/src/db/schema.sql` — mencakup tabel `users`, `oauth_accounts`, `projects`, `project_files`, `project_versions`, `chat_sessions`, `chat_messages`, `templates`, `api_keys`, `ai_usage_logs`, `admin_logs`.

## 🐳 Docker

- `docker/Dockerfile.frontend` — build Next.js production
- `docker/Dockerfile.backend` — build Express (TypeScript → JS)
- `docker-compose.yml` — orchestrate frontend + backend + postgres + redis

## 🧩 Status Implementasi

Repo ini adalah scaffold arsitektur lengkap dan dapat dikembangkan lebih lanjut (production-ready foundation): seluruh routing, skema database, layer keamanan, dan abstraksi multi-provider AI sudah utuh dan berjalan. Beberapa fitur UI lanjutan (mis. live preview world Minecraft, version diff visual) disediakan sebagai titik ekstensi (`TODO` di kode terkait) agar tim dapat mengembangkan sesuai kebutuhan tanpa merombak arsitektur.

## 📄 Lisensi

MIT — bebas dikembangkan untuk kebutuhan pribadi maupun komersial.
