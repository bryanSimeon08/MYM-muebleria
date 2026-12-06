import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/session";

/**
 * Limpia una sesión que ya no corresponde a ningún usuario (por ejemplo,
 * después de `npm run db:reset`) y manda a iniciar sesión de nuevo.
 * Existe porque un Server Component no puede borrar cookies: sin esto, el
 * proxy y requireUser() se redirigirían entre sí sin fin.
 */
export function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next") ?? "";
  const url = new URL("/ingresar", request.url);
  if (next.startsWith("/") && !next.startsWith("//")) url.searchParams.set("next", next);
  const res = NextResponse.redirect(url);
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
