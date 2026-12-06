import "server-only";

/**
 * Integración con Mercado Pago Checkout Pro mediante su API REST
 * (https://www.mercadopago.com.pe/developers/es/reference).
 * Sin MP_ACCESS_TOKEN la tienda usa la pasarela simulada.
 */
const API = "https://api.mercadopago.com";

export function mercadoPagoHabilitado() {
  return Boolean(process.env.MP_ACCESS_TOKEN?.trim());
}

function token() {
  const t = process.env.MP_ACCESS_TOKEN?.trim();
  if (!t) throw new Error("MP_ACCESS_TOKEN no está configurado.");
  return t;
}

export function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

type ItemPreferencia = { id: string; title: string; quantity: number; unit_price: number };

export async function crearPreferencia(input: {
  pedidoId: string;
  numero: string;
  items: ItemPreferencia[];
  payer: { name: string; email: string };
}) {
  const base = appUrl();
  const esPublica = base.startsWith("https://");
  const resultado = `${base}/pago/resultado`;

  const body = {
    items: input.items.map((i) => ({ ...i, currency_id: "PEN" })),
    payer: input.payer,
    external_reference: input.pedidoId,
    statement_descriptor: "MYM MUEBLERIA",
    metadata: { pedido: input.numero },
    back_urls: { success: resultado, failure: resultado, pending: resultado },
    // Mercado Pago solo acepta auto_return y webhooks con URLs públicas HTTPS;
    // en localhost el cliente vuelve con el botón "Volver al sitio".
    ...(esPublica && {
      auto_return: "approved",
      notification_url: `${base}/api/webhooks/mercadopago`,
    }),
  };

  const res = await fetch(`${API}/checkout/preferences`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Mercado Pago rechazó la preferencia (${res.status}): ${await res.text()}`);
  }
  const data = (await res.json()) as { id: string; init_point: string; sandbox_init_point?: string };
  const url = token().startsWith("TEST-") && data.sandbox_init_point ? data.sandbox_init_point : data.init_point;
  return { preferenceId: data.id, url };
}

export type PagoMercadoPago = {
  id: number;
  status: string;
  status_detail: string;
  external_reference: string | null;
  transaction_amount: number;
  payment_method_id: string | null;
  card?: { last_four_digits?: string | null } | null;
};

export async function obtenerPago(paymentId: string) {
  const res = await fetch(`${API}/v1/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: `Bearer ${token()}` },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`No se pudo consultar el pago ${paymentId} (${res.status}).`);
  return (await res.json()) as PagoMercadoPago;
}
