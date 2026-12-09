import { env } from "cloudflare:workers";
import { and, eq, gt, lt, sql } from "drizzle-orm";
import { getDb } from "../db";
import { adminSessions, loginAttempts } from "../db/schema";

export const privateHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Content-Type-Options": "nosniff",
  "X-Robots-Tag": "noindex, nofollow"
};
const cookieName = "__Host-anka-yonetim";
const sessionSeconds = 8 * 60 * 60;
const attemptWindow = 15 * 60;
const seconds = () => Math.floor(Date.now() / 1000);
const encoder = new TextEncoder();
const hex = (bytes: Uint8Array) => Array.from(bytes, n => n.toString(16).padStart(2, "0")).join("");
async function digest(value: string) {
  return hex(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(value))));
}
function sessionToken(request: Request) {
  const forwarded = request.headers.get("x-anka-session");
  if (forwarded && /^[a-f0-9]{64}$/.test(forwarded)) return forwarded;
  const cookie = request.headers.get("cookie") ?? "";
  return cookie.split(";").map(s => s.trim()).find(s => s.startsWith(cookieName + "="))?.slice(cookieName.length + 1) ?? "";
}
function sessionCookie(value: string, age: number) {
  return cookieName + "=" + value + "; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=" + age;
}
export async function isAdmin(request: Request) {
  const token = sessionToken(request);
  if (!/^[a-f0-9]{64}$/.test(token) || !env.ANKA_ADMIN_CREDENTIAL) return false;
  const key = await digest(token + env.ANKA_ADMIN_CREDENTIAL);
  const row = await getDb().select({key: adminSessions.tokenHash}).from(adminSessions)
    .where(and(eq(adminSessions.tokenHash, key), gt(adminSessions.expiresAt, seconds()))).limit(1);
  return row.length === 1;
}
export async function denyNonAdmin(request: Request) {
  return await isAdmin(request) ? null : Response.json({error:"Yönetici girişi gerekiyor."}, {status:401,headers:privateHeaders});
}
export async function allowLoginAttempt(request: Request) {
  const now = seconds();
  const cutoff = Math.floor(now / attemptWindow) * attemptWindow + attemptWindow;
  const bucket = await digest((request.headers.get("cf-connecting-ip") ?? "ortak") + ":" + cutoff);
  const db = getDb();
  await db.delete(loginAttempts).where(lt(loginAttempts.expiresAt, now));
  const [counter] = await db.insert(loginAttempts).values({bucket, attempts:1, expiresAt:cutoff})
    .onConflictDoUpdate({target:loginAttempts.bucket, set:{attempts:sql`${loginAttempts.attempts} + 1`}})
    .returning({attempts:loginAttempts.attempts});
  return counter.attempts <= 12;
}
export async function validCredentials(username: string, password: string) {
  const stored = env.ANKA_ADMIN_CREDENTIAL;
  if (!stored || !/^[a-f0-9]{32}\.[a-f0-9]{64}$/.test(stored)) return false;
  const [saltHex, expectedHex] = stored.split(".");
  const salt = Uint8Array.from(saltHex.match(/../g)!, v => parseInt(v,16));
  const key = await crypto.subtle.importKey("raw",encoder.encode(password),"PBKDF2",false,["deriveBits"]);
  const actual = new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:100000,hash:"SHA-256"},key,256));
  let diff = 0;
  for (let i=0;i<actual.length;i++) diff |= actual[i] ^ parseInt(expectedHex.slice(i*2,i*2+2),16);
  return diff === 0 && username === "ankaderslik";
}
export async function createSession() {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const db = getDb(), now = seconds();
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt,now));
  await db.insert(adminSessions).values({tokenHash:await digest(token + env.ANKA_ADMIN_CREDENTIAL),expiresAt:now+sessionSeconds});
  return sessionCookie(token, sessionSeconds);
}
export async function endSession(request:Request) {
  const token = sessionToken(request);
  if (/^[a-f0-9]{64}$/.test(token)) await getDb().delete(adminSessions).where(eq(adminSessions.tokenHash,await digest(token + env.ANKA_ADMIN_CREDENTIAL)));
  return sessionCookie("",0);
}
