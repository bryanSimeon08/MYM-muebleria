import { SignJWT, jwtVerify } from "jose";

/**
 * Sesión sin estado: un JWT firmado (HS256) guardado en una cookie httpOnly.
 * Este módulo no importa nada exclusivo del servidor de Next para que
 * también lo pueda usar proxy.ts.
 */
export const SESSION_COOKIE = "mym_session";
export const SESSION_DAYS = 7;

export type Rol = "CLIENTE" | "ADMIN";

export type SessionPayload = {
  userId: string;
  nombre: string;
  rol: Rol;
};

function secretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("AUTH_SECRET falta o tiene menos de 32 caracteres (ver .env.example).");
  }
  return new TextEncoder().encode(secret);
}

export async function encryptSession(payload: SessionPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(secretKey());
}

export async function decryptSession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ["HS256"] });
    if (typeof payload.userId !== "string" || typeof payload.nombre !== "string") return null;
    if (payload.rol !== "CLIENTE" && payload.rol !== "ADMIN") return null;
    return { userId: payload.userId, nombre: payload.nombre, rol: payload.rol };
  } catch {
    return null;
  }
}

export function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  };
}
