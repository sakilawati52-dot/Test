import "dotenv/config";

function required(key: string, fallback?: string): string {
  const val = process.env[key] ?? fallback;
  if (val === undefined) {
    console.warn(`⚠️  Environment variable ${key} belum diset.`);
    return "";
  }
  return val;
}

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: parseInt(process.env.PORT ?? "4000", 10),
  CLIENT_URL: required("CLIENT_URL", "http://localhost:3000"),

  DB_HOST: required("DB_HOST", "localhost"),
  DB_PORT: parseInt(process.env.DB_PORT ?? "5432", 10),
  DB_USER: required("DB_USER", "scriptforge"),
  DB_PASSWORD: required("DB_PASSWORD", "scriptforge"),
  DB_NAME: required("DB_NAME", "scriptforge_ai"),

  REDIS_HOST: required("REDIS_HOST", "localhost"),
  REDIS_PORT: parseInt(process.env.REDIS_PORT ?? "6379", 10),
  REDIS_PASSWORD: process.env.REDIS_PASSWORD ?? undefined,

  JWT_ACCESS_SECRET: required("JWT_ACCESS_SECRET", "dev_access_secret_change_me_32chars"),
  JWT_REFRESH_SECRET: required("JWT_REFRESH_SECRET", "dev_refresh_secret_change_me_32chars"),
  JWT_ACCESS_EXPIRES: process.env.JWT_ACCESS_EXPIRES ?? "15m",
  JWT_REFRESH_EXPIRES: process.env.JWT_REFRESH_EXPIRES ?? "7d",

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET ?? "",
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL ?? "",

  GITHUB_CLIENT_ID: process.env.GITHUB_CLIENT_ID ?? "",
  GITHUB_CLIENT_SECRET: process.env.GITHUB_CLIENT_SECRET ?? "",
  GITHUB_CALLBACK_URL: process.env.GITHUB_CALLBACK_URL ?? "",

  CSRF_SECRET: required("CSRF_SECRET", "dev_csrf_secret_change_me_32characters"),
  ENCRYPTION_KEY: required("ENCRYPTION_KEY", "dev_32_byte_key_change_me_please!"),

  DEFAULT_AI_PROVIDER: process.env.DEFAULT_AI_PROVIDER ?? "anthropic",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY ?? "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY ?? "",
  OPENROUTER_API_KEY: process.env.OPENROUTER_API_KEY ?? "",
  OLLAMA_BASE_URL: process.env.OLLAMA_BASE_URL ?? "http://localhost:11434",

  RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? "60000", 10),
  RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX ?? "60", 10),
};
