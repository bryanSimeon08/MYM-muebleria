import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ShieldCheck, FlaskConical } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { codigoPedido, formatSoles } from "@/lib/format";
import { TARJETAS_PRUEBA } from "@/lib/pagos/tarjeta";
import { ClearCart } from "@/components/shop/clear-cart";
import { PaymentForm } from "./payment-form";

export const metadata: Metadata = { title: "Pago seguro | M&M Mueblería" };

export default async function PagoSimuladoPage({ params }: PageProps<"/pago/simulado/[id]">) {
  const { id } = await params;
  const user = await requireUser(`/pago/simulado/${id}`);
  const pedido = await db.pedido.findUnique({ where: { id }, include: { detalles: true } });
  if (!pedido || pedido.usuarioId !== user.id) notFound();
  if (pedido.estado !== "PENDIENTE_PAGO") redirect(`/pago/resultado?pedido=${pedido.id}`);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <ClearCart />
      <div className="grid gap-8 md:grid-cols-[1fr_320px]">
        <div className="rounded-2xl bg-card p-6 shadow-sm ring-1 ring-foreground/10">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Pasarela de pago M&M</p>
              <h1 className="text-2xl font-bold">Pagar pedido {codigoPedido(pedido.numero)}</h1>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-800">
              <FlaskConical className="size-3.5" /> Modo prueba
            </span>
          </div>
          <div className="mt-6">
            <PaymentForm pedidoId={pedido.id} total={formatSoles(pedido.total)} />
          </div>
          <p className="mt-5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" />
            Conexión cifrada. Solo se guardan la marca y los últimos 4 dígitos.
          </p>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="font-bold">Resumen</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {pedido.detalles.map((d) => (
                <li key={d.id} className="flex justify-between gap-2">
                  <span className="text-muted-foreground">
                    {d.cantidad} × {d.nombreProducto}
                  </span>
                  <span>{formatSoles(d.subtotal)}</span>
                </li>
              ))}
              <li className="flex justify-between gap-2">
                <span className="text-muted-foreground">Envío</span>
                <span>{Number(pedido.costoEnvio) === 0 ? "Gratis" : formatSoles(pedido.costoEnvio)}</span>
              </li>
            </ul>
            <div className="mt-3 flex justify-between border-t pt-3 font-semibold">
              <span>Total</span>
              <span className="text-primary">{formatSoles(pedido.total)}</span>
            </div>
          </div>
          <div className="rounded-2xl border border-dashed border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
            <p className="font-semibold">Tarjetas de prueba</p>
            <ul className="mt-2 space-y-1 font-mono">
              {TARJETAS_PRUEBA.map((t) => (
                <li key={t.numero}>
                  {t.numero} · <span className="font-sans">{t.resultado}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2">Usa cualquier titular, una fecha futura (MM/AA) y CVV de 3 dígitos.</p>
          </div>
          <Link href={`/cuenta/pedidos/${pedido.numero}`} className="text-center text-xs text-muted-foreground hover:text-foreground">
            Pagar más tarde
          </Link>
        </aside>
      </div>
    </div>
  );
}
