import "server-only";

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

const ADMIN_COOKIE = "fc_admin";
const pinCookie = (groupId: string) => `fc_pin_${groupId}`;
const hostCookie = (groupId: string) => `fc_host_${groupId}`;

const isProduction = process.env.NODE_ENV === "production";
const ONE_YEAR = 60 * 60 * 24 * 365;

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (isProduction) throw new Error("SESSION_SECRET is required in production");
  return "dev-only-secret-change-me";
}

type AdminAccount = { email: string; password: string };

/** ADMIN_EMAIL/ADMIN_PASSWORD plus optional ADMIN_EMAIL_2/ADMIN_PASSWORD_2 … _9 */
function adminAccounts(): AdminAccount[] {
  const accounts: AdminAccount[] = [];
  const add = (email: string | undefined, password: string | undefined) => {
    if (email && password) accounts.push({ email: email.trim().toLowerCase(), password });
  };
  if (process.env.ADMIN_EMAIL) add(process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD);
  else if (!isProduction) add("admin@local", "admin");
  for (let i = 2; i <= 9; i++) add(process.env[`ADMIN_EMAIL_${i}`], process.env[`ADMIN_PASSWORD_${i}`]);
  return accounts;
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function hmac(value: string): string {
  return createHmac("sha256", sessionSecret()).update(value).digest("base64url");
}

const cookieBase = { httpOnly: true, sameSite: "lax" as const, secure: isProduction, path: "/" };

// ---------- Admin ----------

export function checkAdminCredentials(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  return adminAccounts().some((a) => safeEqual(normalized, a.email) && safeEqual(password, a.password));
}

export async function startAdminSession(email: string) {
  const token = await new SignJWT({ role: "admin" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(email.trim().toLowerCase())
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(new TextEncoder().encode(sessionSecret()));
  (await cookies()).set(ADMIN_COOKIE, token, { ...cookieBase, maxAge: 60 * 60 * 24 * 7 });
}

export async function endAdminSession() {
  (await cookies()).delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, new TextEncoder().encode(sessionSecret()));
    return payload.role === "admin" && adminAccounts().some((a) => a.email === payload.sub);
  } catch {
    return false;
  }
}

export async function requireAdmin() {
  if (!(await isAdmin())) throw new Error("Bạn cần đăng nhập admin để làm việc này.");
}

// ---------- PIN (group access code and host code) ----------

export function hashPin(pin: string): string {
  const salt = randomBytes(16).toString("base64url");
  const hash = scryptSync(pin, salt, 32).toString("base64url");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPinHash(pin: string, stored: string): boolean {
  const [, salt, hash] = stored.split("$");
  if (!salt || !hash) return false;
  return safeEqual(scryptSync(pin, salt, 32).toString("base64url"), hash);
}

/** A pass is bound to the PIN hash, so changing the PIN invalidates every old pass. */
export async function grantGroupPass(groupId: string, pinHash: string) {
  (await cookies()).set(pinCookie(groupId), hmac(`${groupId}:${pinHash}`), { ...cookieBase, maxAge: ONE_YEAR });
}

export async function hasGroupPass(groupId: string, pinHash: string): Promise<boolean> {
  const value = (await cookies()).get(pinCookie(groupId))?.value;
  return !!value && safeEqual(value, hmac(`${groupId}:${pinHash}`));
}

export async function grantHostPass(groupId: string, hostPinHash: string) {
  (await cookies()).set(hostCookie(groupId), hmac(`host:${groupId}:${hostPinHash}`), { ...cookieBase, maxAge: ONE_YEAR });
}

export async function hasHostPass(groupId: string, hostPinHash: string): Promise<boolean> {
  const value = (await cookies()).get(hostCookie(groupId))?.value;
  return !!value && safeEqual(value, hmac(`host:${groupId}:${hostPinHash}`));
}

export async function revokeHostPass(groupId: string) {
  (await cookies()).delete(hostCookie(groupId));
}

// ---------- Rate limit ----------

const ATTEMPT_LIMIT = 10;
const ATTEMPT_WINDOW = 10 * 60_000;
export const TOO_MANY_ATTEMPTS = "Nhập sai nhiều lần. Thử lại sau 10 phút.";

const failures = new Map<string, number[]>();

/** Vercel sets x-forwarded-for itself, so a visitor cannot choose it. An IPv6 visitor owns a whole /64. */
async function callerAddress(): Promise<string> {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip;
}

/**
 * Limits wrong codes and passwords per network address; right ones never count, so a whole group can
 * enter its code from the same Wi-Fi. Returns null when there were too many. Kept in memory: each
 * server instance counts on its own.
 */
export async function openAttempt(what: string): Promise<{ fail: () => void } | null> {
  const key = `${what}:${await callerAddress()}`;
  const now = Date.now();
  for (const [k, times] of failures) if (now - times[times.length - 1] >= ATTEMPT_WINDOW) failures.delete(k);
  const recent = (failures.get(key) ?? []).filter((t) => now - t < ATTEMPT_WINDOW);
  if (recent.length >= ATTEMPT_LIMIT) return null;
  return { fail: () => failures.set(key, [...(failures.get(key) ?? []), now]) };
}
