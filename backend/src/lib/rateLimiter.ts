import { connection } from "./redis";

// hourWindow key = senderId + current UTC hour bucket, e.g. "2026-09-10T14"
export function currentHourWindow(d = new Date()): string {
  return d.toISOString().slice(0, 13); // "YYYY-MM-DDTHH"
}

export function nextHourWindowStart(d = new Date()): Date {
  const next = new Date(d);
  next.setUTCMinutes(0, 0, 0);
  next.setUTCHours(next.getUTCHours() + 1);
  return next;
}

/**
 * Atomically increments the counter for senderId+hourWindow and returns
 * whether this send is allowed under `limit`. Uses Redis INCR (atomic,
 * safe across multiple worker processes/instances) with a 2h TTL so keys
 * self-clean.
 */
export async function tryConsumeRateLimit(
  senderId: string,
  limit: number
): Promise<boolean> {
  const key = `ratelimit:${senderId}:${currentHourWindow()}`;
  const count = await connection.incr(key);
  if (count === 1) {
    await connection.expire(key, 7200);
  }
  return count <= limit;
}
