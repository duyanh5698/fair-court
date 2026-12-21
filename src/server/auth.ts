import "server-only";

import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";

export const DEVICE_COOKIE = "fc_device";
const ADMIN_COOKIE = "fc_admin";
const memberCookie = (groupId: string) => `fc_member_${groupId}`;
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

// ---------- Guests ----------

/** Set by src/proxy.ts on every request. */
export async function getDeviceId(): Promise<string | null> {
  return (await cookies()).get(DEVICE_COOKIE)?.value ?? null;
}

export async function getChosenMemberId(groupId: string): Promise<string | null> {
  return (await cookies()).get(memberCookie(groupId))?.value ?? null;
}

export async function setChosenMemberId(groupId: string, memberId: string) {
  (await cookies()).set(memberCookie(groupId), memberId, { ...cookieBase, maxAge: ONE_YEAR });
}

export async function clearChosenMemberId(groupId: string) {
  (await cookies()).delete(memberCookie(groupId));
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

const writeLog = new Map<string, number[]>();

/** Best-effort in-memory limiter for PIN attempts (per server instance). */
export function allowAttempt(key: string, limit = 10): boolean {
  const now = Date.now();
  const recent = (writeLog.get(key) ?? []).filter((t) => now - t < 60_000);
  if (recent.length >= limit) return false;
  recent.push(now);
  writeLog.set(key, recent);
  return true;
}
