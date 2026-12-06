import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import {
  SESSION_COOKIE,
  decryptSession,
  encryptSession,
  sessionCookieOptions,
  type SessionPayload,
} from "@/lib/auth/session";

/**
 * Capa de acceso a datos de autenticación (DAL). Toda página, acción o ruta
 * que necesite saber quién es el usuario pasa por aquí: el proxy solo hace
 * una comprobación optimista, la verificación real está en estas funciones.
 */

export async function createSession(payload: SessionPayload) {
  const token = await encryptSession(payload);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function deleteSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

/** Sesión del JWT (sin ir a la BD). `null` si no hay sesión válida. */
export const getSession = cache(async () => {
  const store = await cookies();
  return decryptSession(store.get(SESSION_COOKIE)?.value);
});

/** Usuario actual leído de la BD (descarta sesiones de usuarios borrados). */
export const getCurrentUser = cache(async () => {
  const session = await getSession();
  if (!session) return null;
  return db.usuario.findUnique({
    where: { id: session.userId },
    select: { id: true, nombre: true, email: true, telefono: true, rol: true, creadoEn: true },
  });
});

/**
 * Sin usuario: si la cookie es válida pero el usuario ya no existe en la BD,
 * hay que borrarla (lo hace /api/auth/salir); si no, el proxy devolvería a la
 * página privada y se formaría un bucle de redirecciones.
 */
async function redirectToLogin(nextPath: string): Promise<never> {
  const next = encodeURIComponent(nextPath);
  if (await getSession()) redirect(`/api/auth/salir?next=${next}`);
  redirect(`/ingresar?next=${next}`);
}

export async function requireUser(nextPath = "/cuenta") {
  const user = await getCurrentUser();
  if (!user) return redirectToLogin(nextPath);
  return user;
}

export async function requireAdmin() {
  const user = await getCurrentUser();
  if (!user) return redirectToLogin("/admin");
  if (user.rol !== "ADMIN") redirect("/cuenta");
  return user;
}
