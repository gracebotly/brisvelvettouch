import { createHmac } from "node:crypto";
import type { Inquiry } from "./inquiry-validation";

export type SaveResult = "saved" | "duplicate" | "limited";

// Saves through one database function that also blocks repeats and rate-limits senders.
// Only a keyed digest of the IP address is stored.
export async function save(ip: string, data: Inquiry): Promise<SaveResult> {
  const key = process.env.SUPABASE_SECRET_KEY!;
  const response = await fetch(new URL("/rest/v1/rpc/submit_inquiry", process.env.SUPABASE_URL), {
    method: "POST",
    // Supabase secret keys go in the apikey header only, not in Authorization.
    headers: { apikey: key, "Content-Type": "application/json" },
    body: JSON.stringify({
      p_service: data.service, p_name: data.name, p_phone: data.phone, p_email: data.email,
      p_date: data.date, p_time: data.time,
      p_sender: createHmac("sha256", key).update(ip).digest("hex"),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  const result: unknown = response.ok ? await response.json() : null;
  if (result === "saved" || result === "duplicate" || result === "limited") return result;
  throw new Error("Storage unavailable");
}
