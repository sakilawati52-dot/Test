# ScriptForge AI — API Reference

Base URL (dev): `http://localhost:4000`

Autentikasi web app menggunakan cookie httpOnly (`sfa.access` / `sfa.refresh`) + header `x-csrf-token` untuk mutasi. Autentikasi REST API publik menggunakan header `x-api-key`.

## Auth
| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/auth/csrf-token` | Ambil CSRF token |
| POST | `/api/auth/register` | Registrasi user baru |
| POST | `/api/auth/login` | Login email/password |
| POST | `/api/auth/refresh` | Refresh access token |
| POST | `/api/auth/logout` | Logout |
| GET | `/api/auth/me` | Profil user saat ini |
| GET | `/api/auth/google` | Mulai OAuth Google |
| GET | `/api/auth/github` | Mulai OAuth GitHub |

## Chat
| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/chat/sessions` | Daftar sesi chat |
| POST | `/api/chat/sessions` | Buat sesi baru |
| GET | `/api/chat/sessions/:id/messages` | Riwayat pesan |
| POST | `/api/chat/sessions/:id/messages` | Simpan pesan user (lanjut via WebSocket `chat:message`) |
| DELETE | `/api/chat/sessions/:id` | Hapus sesi |

**WebSocket event:** `chat:message` → `chat:token` (stream) → `chat:done` | `chat:blocked` | `chat:error`

## Generator
| Method | Endpoint | Deskripsi |
|---|---|---|
| GET | `/api/generator/types` | Daftar seluruh tipe generator Roblox & Minecraft |
| POST | `/api/generator/generate` | Generate kode (platform, type, description, existingCode?) |

## Projects
| Method | Endpoint |
|---|---|
| GET/POST | `/api/projects` |
| PATCH/DELETE | `/api/projects/:id` |
| GET/PUT | `/api/projects/:id/files` |
| DELETE | `/api/projects/:id/files/:fileId` |
| GET | `/api/projects/:id/export` |
| POST | `/api/projects/:id/import` |
| GET/POST | `/api/projects/:id/versions` |
| POST | `/api/projects/:id/versions/:versionId/restore` |

## Templates
| Method | Endpoint |
|---|---|
| GET | `/api/templates?platform=&category=&search=` |
| GET | `/api/templates/:id` |
| POST | `/api/templates/:id/download` |
| POST | `/api/templates` (auth) |

## API Keys
| Method | Endpoint |
|---|---|
| GET/POST | `/api/api-keys` |
| DELETE | `/api/api-keys/:id` |

## Public REST API v1 (header `x-api-key: sfa_...`)
| Method | Endpoint |
|---|---|
| POST | `/api/v1/generate` |
| GET | `/api/v1/usage` |

## Admin (role `admin`)
| Method | Endpoint |
|---|---|
| GET | `/api/admin/dashboard` |
| GET/PATCH | `/api/admin/users`, `/api/admin/users/:id` |
| GET | `/api/admin/usage` |
| GET | `/api/admin/logs` |
| GET | `/api/admin/api-keys` |
