import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MapPin, Store, Phone, MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { codigoPedido, formatFechaHora, formatSoles } from "@/lib/format";
import { whatsappHref } from "@/lib/whatsapp";
import { EstadoPagoBadge, EstadoPedidoBadge } from "@/components/shop/estado-badge";
import { OrderTimeline } from "@/components/shop/order-timeline";
import { FormAlert } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { cancelarPedido, reintentarPago } from "@/app/actions/pedidos";

export const metadata: Metadata = { title: "Detalle del pedido | M&M Mueblería" };

export default async function PedidoPage({ params, searchParams }: PageProps<"/cuenta/pedidos/[numero]">) {
  const { numero } = await params;
  const { pago: pagoParam } = await searchParams;
  const user = await requireUser(`/cuenta/pedidos/${numero}`);
  const n = Number(numero);
  if (!Number.isInteger(n)) notFound();

  const pedido = await db.pedido.findUnique({
    where: { numero: n },
    include: {
      detalles: { include: { producto: { select: { slug: true, imagenes: true } } } },
      pagos: { orderBy: { creadoEn: "desc" } },
    },
  });
  // Un cliente solo ve sus pedidos; el admin puede ver cualquiera.
  if (!pedido || (pedido.usuarioId !== user.id && user.rol !== "ADMIN")) notFound();
  const codigo = codigoPedido(pedido.numero);
  const pendiente = pedido.estado === "PENDIENTE_PAGO";

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link href="/cuenta#pedidos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Mis pedidos
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Pedido {codigo}</h1>
        <EstadoPedidoBadge estado={pedido.estado} />
        <span className="text-sm text-muted-foreground">{formatFechaHora(pedido.creadoEn)}</span>
      </div>

      {pagoParam === "error" && (
        <div className="mt-4">
          <FormAlert>No pudimos conectar con la pasarela de pago. Tu pedido quedó registrado: inténtalo de nuevo en unos minutos.</FormAlert>
        </div>
      )}

      <div className="mt-6 rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
        <OrderTimeline estado={pedido.estado} />
        {pendiente && (
          <div className="mt-5 flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">Tu pedido está reservado. Completa el pago para que el taller empiece a fabricarlo.</p>
            <div className="flex gap-2">
              <form action={cancelarPedido.bind(null, pedido.id)}>
                <Button type="submit" variant="ghost">Cancelar</Button>
              </form>
              <form action={reintentarPago.bind(null, pedido.id)}>
                <Button type="submit">Pagar {formatSoles(pedido.total)}</Button>
              </form>
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-bold">Productos</h2>
          <ul className="mt-3 divide-y">
            {pedido.detalles.map((d) => (
              <li key={d.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <Link href={`/tienda/${d.producto.slug}`} className="font-medium hover:text-primary">{d.nombreProducto}</Link>
                  <p className="text-xs text-muted-foreground">{d.cantidad} × {formatSoles(d.precioUnitario)}</p>
                </div>
                <span className="font-semibold">{formatSoles(d.subtotal)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-2 space-y-1.5 border-t pt-3 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Subtotal</dt><dd>{formatSoles(pedido.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Envío</dt><dd>{Number(pedido.costoEnvio) === 0 ? "Gratis" : formatSoles(pedido.costoEnvio)}</dd></div>
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd className="text-primary">{formatSoles(pedido.total)}</dd></div>
          </dl>
        </section>

        <aside className="flex flex-col gap-4">
          <div className="rounded-2xl bg-card p-5 text-sm ring-1 ring-foreground/10">
            <h2 className="font-bold">Entrega</h2>
            {pedido.metodoEntrega === "DELIVERY" ? (
              <p className="mt-2 flex gap-2 text-muted-foreground">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>{pedido.direccion}, {pedido.distrito}{pedido.referencia && <><br />Ref.: {pedido.referencia}</>}</span>
              </p>
            ) : (
              <p className="mt-2 flex gap-2 text-muted-foreground"><Store className="mt-0.5 size-4 shrink-0" /> Recojo en el taller (Quilmaná, Cañete)</p>
            )}
            <p className="mt-2 flex gap-2 text-muted-foreground"><Phone className="mt-0.5 size-4 shrink-0" /> {pedido.nombreContacto} · {pedido.telefono}</p>
            {pedido.notas && <p className="mt-2 rounded-lg bg-muted p-2 text-xs">{pedido.notas}</p>}
          </div>

          <div className="rounded-2xl bg-card p-5 text-sm ring-1 ring-foreground/10">
            <h2 className="font-bold">Pagos</h2>
            {pedido.pagos.length === 0 ? (
              <p className="mt-2 text-muted-foreground">Sin intentos de pago.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {pedido.pagos.map((p) => (
                  <li key={p.id} className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs text-muted-foreground">
                      {p.proveedor === "MERCADO_PAGO" ? "Mercado Pago" : "Pasarela M&M"}
                      {p.ultimos4 && ` · ${p.metodo ?? ""} •••• ${p.ultimos4}`}
                    </span>
                    <EstadoPagoBadge estado={p.estado} />
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={whatsappHref(`Hola, tengo una consulta sobre mi pedido ${codigo}.`)} target="_blank" rel="noopener noreferrer" />}
          >
            <MessageCircle className="size-4" /> Consultar por WhatsApp
          </Button>
        </aside>
      </div>
    </div>
  );
}
