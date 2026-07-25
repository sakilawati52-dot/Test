import Redis from "ioredis";
import { env } from "../config/env";

export const redis = new Redis({
  host: env.REDIS_HOST,
  port: env.REDIS_PORT,
  password: env.REDIS_PASSWORD,
  maxRetriesPerRequest: 3,
  lazyConnect: false,
});

redis.on("error", (err) => {
  console.error("Redis error:", err.message);
});

/** Cache generic dengan TTL (detik). Dipakai untuk cache hasil generator populer, session, dsb. */
export async function cacheGet<T>(key: string): Promise<T | null> {
  const raw = await redis.get(key);
  return raw ? (JSON.parse(raw) as T) : null;
}

export async function cacheSet(key: string, value: unknown, ttlSeconds = 3600): Promise<void> {
  await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
}

export async function cacheDel(key: string): Promise<void> {
  await redis.del(key);
}

/** Rate-limit counter berbasis Redis (dipakai sebagai lapisan tambahan di luar express-rate-limit,
 *  misalnya untuk membatasi kuota harian per user berdasarkan plan). */
export async function incrementUsageCounter(userId: string, windowKey: string, limit: number): Promise<{ allowed: boolean; count: number }> {
  const key = `usage:${userId}:${windowKey}`;
  const count = await redis.incr(key);
  if (count === 1) {
    await redis.expire(key, 86400); // reset harian
  }
  return { allowed: count <= limit, count };
}
