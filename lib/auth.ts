import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import type { Response, Request } from "express";

export const SESSION_COOKIE_NAME = "admin_session";

const secretKey =
  process.env.SESSION_SECRET || "furniture-store-dev-secret-change-me";
const key = new TextEncoder().encode(secretKey);

const isProd = process.env.NODE_ENV === "production";

export async function createSession(res: Response, username: string) {
  const token = await new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(key);

  // الفرونت إند (Netlify) والباك إند (Vercel) على نطاقين مختلفين،
  // لذلك يجب أن تكون الكوكيز SameSite=None + Secure لتُرسَل بين النطاقين.
  res.cookie(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
}

export function destroySession(res: Response) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    path: "/",
  });
}

export async function getSession(req: Request) {
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return payload as { username: string };
  } catch {
    return null;
  }
}

export function verifyPassword(plain: string, hash: string) {
  return bcrypt.compareSync(plain, hash);
}

export function hashPassword(plain: string) {
  return bcrypt.hashSync(plain, 10);
}
