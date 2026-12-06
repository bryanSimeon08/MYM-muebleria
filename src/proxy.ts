import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, decryptSession } from "@/lib/auth/session";

/**
 * Comprobación optimista de sesión (Next 16: "proxy", antes "middleware").
 * Solo lee la cookie firmada; la autorización definitiva la hace cada página
 * con requireUser()/requireAdmin() contra la base de datos.
 */
const PRIVATE = ["/cuenta", "/checkout", "/admin", "/pago"];
const GUEST_ONLY = ["/ingresar", "/registro"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const session = await decryptSession(request.cookies.get(SESSION_COOKIE)?.value);

  const isPrivate = PRIVATE.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (isPrivate && !session) {
    const url = new URL("/ingresar", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin") && session?.rol !== "ADMIN") {
    return NextResponse.redirect(new URL("/cuenta", request.url));
  }

  if (GUEST_ONLY.includes(pathname) && session) {
    return NextResponse.redirect(new URL(session.rol === "ADMIN" ? "/admin" : "/cuenta", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/cuenta/:path*", "/checkout/:path*", "/admin/:path*", "/pago/:path*", "/ingresar", "/registro"],
};
