import { createHmac, timingSafeEqual } from "node:crypto";
import { sincronizarPagoMercadoPago } from "@/lib/pagos";
import { mercadoPagoHabilitado } from "@/lib/pagos/mercadopago";

/**
 * Webhook de Mercado Pago (notificaciones de pagos). Solo funciona con una
 * URL pública HTTPS (por ejemplo, el sitio desplegado en Vercel).
 * La notificación no se cree tal cual: se vuelve a consultar el pago en la
 * API de Mercado Pago con nuestro Access Token antes de tocar la BD.
 */
function firmaValida(request: Request, dataId: string) {
  const secret = process.env.MP_WEBHOOK_SECRET?.trim();
  if (!secret) return true; // sin clave configurada se confía en la re-consulta a la API
  const header = request.headers.get("x-signature") ?? "";
  const requestId = request.headers.get("x-request-id") ?? "";
  const parts = Object.fromEntries(header.split(",").map((p) => p.trim().split("=") as [string, string]));
  if (!parts.ts || !parts.v1) return false;
  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const esperado = createHmac("sha256", secret).update(manifest).digest("hex");
  const a = Buffer.from(esperado);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!mercadoPagoHabilitado()) return new Response("Mercado Pago no configurado", { status: 503 });

  const url = new URL(request.url);
  const body = (await request.json().catch(() => ({}))) as { type?: string; action?: string; data?: { id?: string | number } };
  const tipo = body.type ?? url.searchParams.get("type") ?? url.searchParams.get("topic");
  const id = String(body.data?.id ?? url.searchParams.get("data.id") ?? url.searchParams.get("id") ?? "");

  if (tipo !== "payment" || !id) return new Response("ignorado", { status: 200 });
  if (!firmaValida(request, id)) return new Response("firma inválida", { status: 401 });

  try {
    await sincronizarPagoMercadoPago(id);
    return new Response("ok", { status: 200 });
  } catch (e) {
    console.error("Webhook Mercado Pago", e);
    // 500 hace que Mercado Pago reintente la notificación más tarde.
    return new Response("error", { status: 500 });
  }
}
