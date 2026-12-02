import { createHash } from "node:crypto";
import type { Request, Response } from "firebase-functions/v2/https";
import { Timestamp } from "firebase-admin/firestore";
import { adminAuth, db } from "./admin";

const allowedOrigins = new Set([
  "https://metafitnutri.vercel.app",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
]);

export function setCors(req: Request, res: Response): boolean {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Headers", "authorization, content-type, x-client-info");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");

  if (req.method === "OPTIONS") {
    res.status(204).end();
    return true;
  }
  return false;
}

export async function requireUser(req: Request, res: Response) {
  const header = req.get("authorization") || req.get("Authorization");
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ error: "authentication_required" });
    return null;
  }

  try {
    return await adminAuth.verifyIdToken(header.slice("Bearer ".length).trim());
  } catch {
    res.status(401).json({ error: "invalid_session" });
    return null;
  }
}

export async function checkDistributedRateLimit(
  uid: string,
  action: string,
  limit: number,
  windowMs = 60_000,
): Promise<boolean> {
  const now = Date.now();
  const windowId = Math.floor(now / windowMs);
  const key = createHash("sha256").update(`${uid}:${action}:${windowId}`).digest("hex");
  const reference = db.collection("rateLimits").doc(key);

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    const data = snapshot.data();
    if (data && data.resetAt.toMillis() > now && data.count >= limit) return false;

    transaction.set(reference, {
      count: data && data.resetAt.toMillis() > now ? data.count + 1 : 1,
      resetAt: Timestamp.fromMillis((windowId + 1) * windowMs),
      expiresAt: Timestamp.fromMillis(now + 24 * 60 * 60 * 1000),
    });
    return true;
  });
}
