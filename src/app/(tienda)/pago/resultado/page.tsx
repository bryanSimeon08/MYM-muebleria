import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Clock, XCircle, Package } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { codigoPedido, formatFechaHora, formatSoles } from "@/lib/format";
import { mercadoPagoHabilitado } from "@/lib/pagos/mercadopago";
import { sincronizarPagoMercadoPago } from "@/lib/pagos";
import { reintentarPago } from "@/app/actions/pedidos";
import { ClearCart } from "@/components/shop/clear-cart";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Resultado del pago | M&M Mueblería" };

/**
 * Llegan aquí la pasarela simulada (?pedido=…) y Mercado Pago al volver
 * (?payment_id=…&status=…&external_reference=…). El estado que se muestra
 * nunca se toma de la URL: se consulta el pago en Mercado Pago y se lee la BD.
 */
export default async function ResultadoPagoPage({ searchParams }: PageProps<"/pago/resultado">) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const user = await requireUser("/cuenta");

  const paymentId = one(sp.payment_id) ?? one(sp.collection_id);
  let pedidoId = one(sp.pedido) ?? one(sp.external_reference);
  if (paymentId && paymentId !== "null" && mercadoPagoHabilitado()) {
    try {
      pedidoId = (await sincronizarPagoMercadoPago(paymentId)) ?? pedidoId;
    } catch (e) {
      console.error("No se pudo verificar el pago en Mercado Pago", e);
    }
  }
  if (!pedidoId) notFound();

  const pedido = await db.pedido.findUnique({
    where: { id: pedidoId },
    include: { pagos: { orderBy: { actualizadoEn: "desc" }, take: 1 } },
  });
  if (!pedido || pedido.usuarioId !== user.id) notFound();
  const pago = pedido.pagos[0];

  const pagado = pedido.estado !== "PENDIENTE_PAGO" && pedido.estado !== "CANCELADO";
  const rechazado = !pagado && pago?.estado === "RECHAZADO";
  const vista = pagado
    ? { icon: CheckCircle2, color: "text-primary", bg: "bg-primary/10", title: "¡Pago aprobado!", text: "Recibimos tu pago. El taller ya tiene tu pedido y te escribiremos por WhatsApp para coordinar la entrega." }
    : rechazado
      ? { icon: XCircle, color: "text-destructive", bg: "bg-destructive/10", title: "El pago no se completó", text: pago?.detalle ? `Motivo: ${pago.detalle}. Tu pedido sigue reservado; puedes intentarlo de nuevo.` : "Tu pedido sigue reservado; puedes intentarlo de nuevo." }
      : { icon: Clock, color: "text-amber-600", bg: "bg-amber-100", title: "Pago en proceso", text: "Tu pago está pendiente de confirmación. Actualizaremos el pedido apenas la pasarela lo apruebe." };

  return (
    <div className="mx-auto max-w-xl px-4 py-14">
      <ClearCart />
      <div className="rounded-2xl bg-card p-8 text-center shadow-sm ring-1 ring-foreground/10">
        <span className={`mx-auto flex size-16 items-center justify-center rounded-full ${vista.bg}`}>
          <vista.icon className={`size-9 ${vista.color}`} />
        </span>
        <h1 className="mt-4 text-2xl font-bold">{vista.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{vista.text}</p>

        <dl className="mt-6 grid grid-cols-2 gap-3 rounded-xl bg-muted/60 p-4 text-left text-sm">
          <div>
            <dt className="text-xs text-muted-foreground">Pedido</dt>
            <dd className="font-semibold">{codigoPedido(pedido.numero)}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted-foreground">Total</dt>
            <dd className="font-semibold">{formatSoles(pedido.total)}</dd>
          </div>
          {pago?.idTransaccion && (
            <div>
              <dt className="text-xs text-muted-foreground">Operación</dt>
              <dd className="font-mono text-xs">{pago.idTransaccion}</dd>
            </div>
          )}
          {pago && (
            <div>
              <dt className="text-xs text-muted-foreground">Medio</dt>
              <dd className="capitalize">
                {pago.metodo ?? (pago.proveedor === "MERCADO_PAGO" ? "Mercado Pago" : "—")}
                {pago.ultimos4 && ` •••• ${pago.ultimos4}`}
              </dd>
            </div>
          )}
          <div className="col-span-2">
            <dt className="text-xs text-muted-foreground">Fecha</dt>
            <dd>{formatFechaHora(pago?.actualizadoEn ?? pedido.creadoEn)}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          {!pagado && pedido.estado === "PENDIENTE_PAGO" && (
            <form action={reintentarPago.bind(null, pedido.id)}>
              <Button type="submit" size="lg" className="w-full">Intentar pagar de nuevo</Button>
            </form>
          )}
          <Button size="lg" variant={pagado ? "default" : "outline"} nativeButton={false} render={<Link href={`/cuenta/pedidos/${pedido.numero}`} />}>
            <Package className="size-4" /> Ver mi pedido
          </Button>
          <Button size="lg" variant="ghost" nativeButton={false} render={<Link href="/tienda" />}>
            Seguir comprando
          </Button>
        </div>
      </div>
    </div>
  );
}
