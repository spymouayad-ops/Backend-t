import fs from "fs";
import path from "path";
import { Redis } from "@upstash/redis";

const hasRedis =
  !!process.env.UPSTASH_REDIS_REST_URL && !!process.env.UPSTASH_REDIS_REST_TOKEN;

const redis = hasRedis ? Redis.fromEnv() : null;

const KEY = "furniture_store_data";
const LOCAL_DB_PATH = path.join(process.cwd(), "data", "db.json");

// خط دفاع أخير: إن لم يتم ربط Redis ولم يكن نظام الملفات قابلًا للكتابة
// (كحال Vercel بدون قاعدة بيانات)، نستخدم الذاكرة المؤقتة لمنع تعطل الموقع.
// تنبيه: هذا الوضع غير دائم وتُفقد فيه البيانات عند إعادة تشغيل الخادم،
// لذلك يُنصح بشدة بربط Redis في الإنتاج (راجع README).
const memoryStore: { value: unknown } = (globalThis as any).__furnitureMemoryStore || {
  value: null,
};
(globalThis as any).__furnitureMemoryStore = memoryStore;

export const usingRedis = hasRedis;

export async function kvGet<T>(): Promise<T | null> {
  if (redis) {
    const data = await redis.get<T>(KEY);
    return data ?? null;
  }
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      return JSON.parse(fs.readFileSync(LOCAL_DB_PATH, "utf-8")) as T;
    }
  } catch {
    // تجاهل وننتقل للذاكرة
  }
  return (memoryStore.value as T) ?? null;
}

export async function kvSet<T>(value: T): Promise<void> {
  if (redis) {
    await redis.set(KEY, value);
    return;
  }
  try {
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(value, null, 2), "utf-8");
    return;
  } catch {
    memoryStore.value = value;
  }
}
