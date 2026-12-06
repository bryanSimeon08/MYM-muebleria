import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageCircle, MapPin, Store, Phone, Mail } from "lucide-react";
import { db } from "@/lib/db";
import { codigoPedido, formatFechaHora, formatSoles } from "@/lib/format";
import { EstadoPagoBadge, EstadoPedidoBadge, ESTADOS_PEDIDO } from "@/components/shop/estado-badge";
import { OrderTimeline } from "@/components/shop/order-timeline";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";
import { cambiarEstadoPedido } from "@/app/actions/admin";

export default async function AdminPedidoPage({ params }: PageProps<"/admin/pedidos/[numero]">) {
  const { numero } = await params;
  const n = Number(numero);
  if (!Number.isInteger(n)) notFound();
  const pedido = await db.pedido.findUnique({
    where: { numero: n },
    include: { usuario: true, detalles: true, pagos: { orderBy: { creadoEn: "desc" } } },
  });
  if (!pedido) notFound();
  const codigo = codigoPedido(pedido.numero);
  const wa = `https://wa.me/51${pedido.telefono}?text=${encodeURIComponent(`Hola ${pedido.nombreContacto.split(" ")[0]}, te escribimos de M&M Mueblería por tu pedido ${codigo}.`)}`;

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/pedidos" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Pedidos
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">Pedido {codigo}</h1>
        <EstadoPedidoBadge estado={pedido.estado} />
        <span className="text-sm text-muted-foreground">{formatFechaHora(pedido.creadoEn)}</span>
      </div>

      <div className="mt-5 rounded-xl bg-card p-5 ring-1 ring-foreground/10">
        <OrderTimeline estado={pedido.estado} />
        <form key={pedido.estado} action={cambiarEstadoPedido.bind(null, pedido.id)} className="mt-5 flex flex-wrap items-end gap-3 border-t pt-4">
          <div className="min-w-56">
            <label htmlFor="estado" className="text-xs font-medium">Cambiar estado</label>
            <NativeSelect id="estado" name="estado" defaultValue={pedido.estado} className="mt-1 h-9">
              {ESTADOS_PEDIDO.map((e) => (
                <option key={e.value} value={e.value}>{e.label}</option>
              ))}
            </NativeSelect>
          </div>
          <Button type="submit" className="h-9">Guardar estado</Button>
          <Button variant="outline" className="h-9" nativeButton={false} render={<a href={wa} target="_blank" rel="noopener noreferrer" />}>
            <MessageCircle className="size-4" /> Escribir al cliente
          </Button>
        </form>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-[1fr_300px]">
        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-bold">Detalle</h2>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {pedido.detalles.map((d) => (
                <tr key={d.id} className="border-b">
                  <td className="py-2">{d.nombreProducto}</td>
                  <td className="py-2 text-center text-muted-foreground">{d.cantidad} × {formatSoles(d.precioUnitario)}</td>
                  <td className="py-2 text-right font-medium tabular-nums">{formatSoles(d.subtotal)}</td>
                </tr>
              ))}
              <tr><td className="pt-3 text-muted-foreground" colSpan={2}>Subtotal</td><td className="pt-3 text-right tabular-nums">{formatSoles(pedido.subtotal)}</td></tr>
              <tr><td className="text-muted-foreground" colSpan={2}>Envío</td><td className="text-right tabular-nums">{formatSoles(pedido.costoEnvio)}</td></tr>
              <tr className="text-base font-semibold"><td colSpan={2}>Total</td><td className="text-right text-primary tabular-nums">{formatSoles(pedido.total)}</td></tr>
            </tbody>
          </table>

          <h2 className="mt-6 font-bold">Pagos</h2>
          <ul className="mt-2 divide-y text-sm">
            {pedido.pagos.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
                <EstadoPagoBadge estado={p.estado} />
                <span>{p.proveedor === "MERCADO_PAGO" ? "Mercado Pago" : "Pasarela simulada"}</span>
                {p.ultimos4 && <span className="capitalize text-muted-foreground">{p.metodo} •••• {p.ultimos4}</span>}
                {p.idTransaccion && <span className="font-mono text-xs text-muted-foreground">{p.idTransaccion}</span>}
                <span className="ml-auto text-xs text-muted-foreground">{formatFechaHora(p.actualizadoEn)}</span>
                {p.detalle && <p className="w-full text-xs text-muted-foreground">{p.detalle}</p>}
              </li>
            ))}
            {pedido.pagos.length === 0 && <li className="py-2 text-muted-foreground">Sin pagos registrados.</li>}
          </ul>
        </section>

        <aside className="h-fit rounded-xl bg-card p-5 text-sm ring-1 ring-foreground/10">
          <h2 className="font-bold">Cliente</h2>
          <p className="mt-2 font-medium">{pedido.usuario.nombre}</p>
          <p className="mt-1 flex items-center gap-2 text-muted-foreground"><Mail className="size-4" /> {pedido.usuario.email}</p>
          <p className="mt-1 flex items-center gap-2 text-muted-foreground"><Phone className="size-4" /> {pedido.nombreContacto} · {pedido.telefono}</p>
          <h2 className="mt-5 font-bold">Entrega</h2>
          {pedido.metodoEntrega === "DELIVERY" ? (
            <p className="mt-2 flex gap-2 text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" /> {pedido.direccion}, {pedido.distrito}{pedido.referencia ? ` (Ref.: ${pedido.referencia})` : ""}</p>
          ) : (
            <p className="mt-2 flex gap-2 text-muted-foreground"><Store className="mt-0.5 size-4 shrink-0" /> Recojo en el taller</p>
          )}
          {pedido.notas && <p className="mt-3 rounded-lg bg-muted p-2 text-xs">{pedido.notas}</p>}
        </aside>
      </div>
    </div>
  );
}
