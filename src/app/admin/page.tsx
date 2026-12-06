import Link from "next/link";
import { TrendingUp, ShoppingCart, Users, FileText, AlertTriangle, ArrowRight } from "lucide-react";
import { db } from "@/lib/db";
import { codigoPedido, formatFecha, formatSoles } from "@/lib/format";
import { EstadoPedidoBadge } from "@/components/shop/estado-badge";

const PAGADOS = ["PAGADO", "EN_FABRICACION", "LISTO_ENTREGA", "ENTREGADO"] as const;

export default async function AdminDashboard() {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);

  const [ventas, pedidosMes, clientes, cotizacionesNuevas, porEstado, recientes, stockBajo, detallesVendidos] = await Promise.all([
    db.pedido.aggregate({ where: { estado: { in: [...PAGADOS] } }, _sum: { total: true }, _count: true }),
    db.pedido.count({ where: { creadoEn: { gte: inicioMes }, estado: { not: "CANCELADO" } } }),
    db.usuario.count({ where: { rol: "CLIENTE" } }),
    db.cotizacion.count({ where: { estado: "NUEVA" } }),
    db.pedido.groupBy({ by: ["estado"], _count: true }),
    db.pedido.findMany({ orderBy: { creadoEn: "desc" }, take: 6, include: { usuario: { select: { nombre: true } } } }),
    db.producto.findMany({
      where: { activo: true, stock: { gt: 0, lte: 2 }, categoria: { slug: { not: "servicios" } } },
      orderBy: { stock: "asc" },
      take: 6,
      select: { id: true, nombre: true, stock: true },
    }),
    db.detallePedido.findMany({
      where: { pedido: { estado: { in: [...PAGADOS] } } },
      select: { subtotal: true, producto: { select: { categoria: { select: { nombre: true } } } } },
    }),
  ]);

  const totalVentas = Number(ventas._sum.total ?? 0);
  const ticket = ventas._count ? totalVentas / ventas._count : 0;
  const porCategoria = new Map<string, number>();
  for (const d of detallesVendidos) {
    const c = d.producto.categoria.nombre;
    porCategoria.set(c, (porCategoria.get(c) ?? 0) + Number(d.subtotal));
  }
  const categorias = [...porCategoria].sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...categorias.map(([, v]) => v));
  const conteo = Object.fromEntries(porEstado.map((e) => [e.estado, e._count]));

  const kpis = [
    { label: "Ventas confirmadas", value: formatSoles(totalVentas), sub: `${ventas._count} pedidos pagados`, icon: TrendingUp },
    { label: "Ticket promedio", value: formatSoles(ticket), sub: "por pedido pagado", icon: ShoppingCart },
    { label: "Pedidos este mes", value: String(pedidosMes), sub: `${conteo.PAGADO ?? 0} por pasar a fabricación`, icon: ShoppingCart },
    { label: "Clientes registrados", value: String(clientes), sub: `${cotizacionesNuevas} cotizaciones nuevas`, icon: Users },
  ];

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-2xl font-bold">Resumen del negocio</h1>
      <p className="text-sm text-muted-foreground">Datos en vivo desde PostgreSQL.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            <div className="flex items-center justify-between text-muted-foreground">
              <p className="text-xs font-medium">{k.label}</p>
              <k.icon className="size-4" />
            </div>
            <p className="mt-2 font-heading text-2xl font-bold tabular-nums">{k.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
          <div className="flex items-center justify-between">
            <h2 className="font-bold">Pedidos recientes</h2>
            <Link href="/admin/pedidos" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Ver todos <ArrowRight className="size-3" />
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-xs text-muted-foreground">
                <tr className="border-b">
                  <th className="py-2 font-medium">Pedido</th>
                  <th className="py-2 font-medium">Cliente</th>
                  <th className="py-2 font-medium">Fecha</th>
                  <th className="py-2 font-medium">Estado</th>
                  <th className="py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {recientes.map((p) => (
                  <tr key={p.id} className="border-b last:border-0">
                    <td className="py-2.5">
                      <Link href={`/admin/pedidos/${p.numero}`} className="font-mono font-semibold text-primary hover:underline">
                        {codigoPedido(p.numero)}
                      </Link>
                    </td>
                    <td className="py-2.5">{p.usuario.nombre}</td>
                    <td className="py-2.5 text-muted-foreground">{formatFecha(p.creadoEn)}</td>
                    <td className="py-2.5"><EstadoPedidoBadge estado={p.estado} /></td>
                    <td className="py-2.5 text-right font-semibold tabular-nums">{formatSoles(p.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {recientes.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Aún no hay pedidos.</p>}
          </div>
        </section>

        <div className="flex flex-col gap-6">
          <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="font-bold">Ventas por categoría</h2>
            <p className="text-xs text-muted-foreground">Pedidos pagados, en soles</p>
            {categorias.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">Sin ventas confirmadas todavía.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {categorias.map(([nombre, valor]) => (
                  <li key={nombre} title={`${nombre}: ${formatSoles(valor)}`} className="group">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{nombre}</span>
                      <span className="tabular-nums text-muted-foreground group-hover:text-foreground">{formatSoles(valor)}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-muted">
                      <div
                        className="h-2 rounded-full bg-[#0d9488] transition-opacity group-hover:opacity-80"
                        style={{ width: `${Math.max(2, (valor / max) * 100)}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 font-bold">
              <AlertTriangle className="size-4 text-amber-600" /> Últimas unidades
            </h2>
            {stockBajo.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Ningún producto en stock está por agotarse.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-sm">
                {stockBajo.map((p) => (
                  <li key={p.id} className="flex justify-between gap-2">
                    <Link href={`/admin/productos/${p.id}`} className="truncate hover:text-primary">{p.nombre}</Link>
                    <span className={p.stock === 1 ? "font-semibold text-amber-700" : "text-muted-foreground"}>
                      {p.stock} ud.
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <Link
            href="/admin/cotizaciones"
            className="flex items-center gap-3 rounded-xl bg-gradient-to-br from-primary to-secondary-foreground p-4 text-primary-foreground"
          >
            <FileText className="size-6" />
            <div className="flex-1">
              <p className="font-semibold">{cotizacionesNuevas} cotizaciones por responder</p>
              <p className="text-xs text-white/80">Respóndelas desde el panel</p>
            </div>
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
