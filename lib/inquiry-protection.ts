import { createHmac } from "node:crypto";
import { Redis } from "@upstash/redis";
import type { Inquiry } from "./inquiry-validation";

// Shared across Vercel instances. Only short-lived keyed digests reach Redis.
export async function reserve(ip: string, data: Inquiry) {
  const redis = Redis.fromEnv();
  const digest = (value: string) =>
    createHmac("sha256", process.env.INQUIRY_SECRET!).update(value).digest("hex");
  const rate = "rate:" + digest(ip);
  const duplicate = "pending:" + digest(data.email.toLowerCase() + ":" + data.service);
  const [count] = await redis.multi().incr(rate).expire(rate, 600, "NX").exec<[number, number]>();
  if (count > 5 || !await redis.set(duplicate, 1, { nx: true, ex: 120 })) return null;
  return () => redis.del(duplicate);
}
