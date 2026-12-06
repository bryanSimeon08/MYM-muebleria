import Link from "next/link";
import { db } from "@/lib/db";
import { codigoPedido, formatFecha, formatSoles } from "@/lib/format";
import { EstadoPedidoBadge, ESTADOS_PEDIDO } from "@/components/shop/estado-badge";
import type { EstadoPedido } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";

export default async function AdminPedidosPage({ searchParams }: PageProps<"/admin/pedidos">) {
  const { estado } = await searchParams;
  const filtro = ESTADOS_PEDIDO.some((e) => e.value === estado) ? (estado as EstadoPedido) : undefined;
  const [pedidos, conteo] = await Promise.all([
    db.pedido.findMany({
      where: filtro ? { estado: filtro } : undefined,
      orderBy: { creadoEn: "desc" },
      include: { usuario: { select: { nombre: true, email: true } }, _count: { select: { detalles: true } } },
    }),
    db.pedido.groupBy({ by: ["estado"], _count: true }),
  ]);
  const n = Object.fromEntries(conteo.map((c) => [c.estado, c._count]));
  const total = conteo.reduce((s, c) => s + c._count, 0);

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Pedidos</h1>
      <p className="text-sm text-muted-foreground">Cambia el estado para avisar al cliente en qué etapa está su mueble.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href="/admin/pedidos"
          className={cn("rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-foreground/10", !filtro ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
        >
          Todos ({total})
        </Link>
        {ESTADOS_PEDIDO.map((e) => (
          <Link
            key={e.value}
            href={`/admin/pedidos?estado=${e.value}`}
            className={cn("rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-foreground/10", filtro === e.value ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
          >
            {e.label} ({n[e.value] ?? 0})
          </Link>
        ))}
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl bg-card ring-1 ring-foreground/10">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-2.5 font-medium">Pedido</th>
              <th className="px-4 py-2.5 font-medium">Cliente</th>
              <th className="px-4 py-2.5 font-medium">Fecha</th>
              <th className="px-4 py-2.5 font-medium">Entrega</th>
              <th className="px-4 py-2.5 font-medium">Estado</th>
              <th className="px-4 py-2.5 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id} className="border-t hover:bg-muted/40">
                <td className="px-4 py-3">
                  <Link href={`/admin/pedidos/${p.numero}`} className="font-mono font-semibold text-primary hover:underline">
                    {codigoPedido(p.numero)}
                  </Link>
                  <p className="text-xs text-muted-foreground">{p._count.detalles} producto{p._count.detalles === 1 ? "" : "s"}</p>
                </td>
                <td className="px-4 py-3">
                  {p.usuario.nombre}
                  <p className="text-xs text-muted-foreground">{p.usuario.email}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{formatFecha(p.creadoEn)}</td>
                <td className="px-4 py-3 text-muted-foreground">{p.metodoEntrega === "DELIVERY" ? p.distrito : "Recojo en taller"}</td>
                <td className="px-4 py-3"><EstadoPedidoBadge estado={p.estado} /></td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums">{formatSoles(p.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {pedidos.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">No hay pedidos con este estado.</p>}
      </div>
    </div>
  );
}
