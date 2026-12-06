import type { Metadata } from "next";
import Link from "next/link";
import { Package, FileText, Mail, Phone, CalendarDays, LayoutDashboard, ArrowRight, ShoppingBag } from "lucide-react";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { codigoCotizacion, codigoPedido, formatFecha, formatSoles } from "@/lib/format";
import { EstadoCotizacionBadge, EstadoPedidoBadge } from "@/components/shop/estado-badge";
import { Button } from "@/components/ui/button";
import { logout } from "@/app/actions/auth";

export const metadata: Metadata = { title: "Mi cuenta | M&M Mueblería" };

export default async function CuentaPage() {
  const user = await requireUser("/cuenta");
  const [pedidos, cotizaciones] = await Promise.all([
    db.pedido.findMany({
      where: { usuarioId: user.id },
      orderBy: { creadoEn: "desc" },
      include: { _count: { select: { detalles: true } } },
    }),
    db.cotizacion.findMany({ where: { OR: [{ usuarioId: user.id }, { email: user.email }] }, orderBy: { creadoEn: "desc" } }),
  ]);
  const totalComprado = pedidos
    .filter((p) => p.estado !== "PENDIENTE_PAGO" && p.estado !== "CANCELADO")
    .reduce((s, p) => s + Number(p.total), 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-primary">Mi cuenta</span>
          <h1 className="text-3xl font-bold">Hola, {user.nombre.split(" ")[0]}</h1>
        </div>
        <div className="flex gap-2">
          {user.rol === "ADMIN" && (
            <Button variant="outline" nativeButton={false} render={<Link href="/admin" />}>
              <LayoutDashboard className="size-4" /> Panel admin
            </Button>
          )}
          <form action={logout}>
            <Button variant="ghost" type="submit">Cerrar sesión</Button>
          </form>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="flex h-fit flex-col gap-4">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex size-12 items-center justify-center rounded-full bg-primary text-lg font-bold text-primary-foreground">
              {user.nombre.charAt(0).toUpperCase()}
            </div>
            <p className="mt-3 font-semibold">{user.nombre}</p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Mail className="size-4" /> {user.email}</li>
              <li className="flex items-center gap-2"><Phone className="size-4" /> {user.telefono ?? "Sin celular registrado"}</li>
              <li className="flex items-center gap-2"><CalendarDays className="size-4" /> Cliente desde {formatFecha(user.creadoEn)}</li>
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
              <p className="text-xs text-muted-foreground">Pedidos</p>
              <p className="font-heading text-2xl font-bold">{pedidos.length}</p>
            </div>
            <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
              <p className="text-xs text-muted-foreground">Comprado</p>
              <p className="font-heading text-lg font-bold">{formatSoles(totalComprado)}</p>
            </div>
          </div>
        </aside>

        <div className="flex flex-col gap-6">
          <section id="pedidos" className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 text-lg font-bold"><Package className="size-5 text-primary" /> Mis pedidos</h2>
            {pedidos.length === 0 ? (
              <div className="mt-4 flex flex-col items-center rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">
                <ShoppingBag className="size-8" />
                <p className="mt-2">Todavía no tienes pedidos.</p>
                <Button className="mt-3" size="sm" nativeButton={false} render={<Link href="/tienda" />}>Ir a la tienda</Button>
              </div>
            ) : (
              <ul className="mt-4 divide-y">
                {pedidos.map((p) => (
                  <li key={p.id}>
                    <Link href={`/cuenta/pedidos/${p.numero}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3 hover:bg-muted/50 sm:px-2">
                      <span className="font-mono text-sm font-semibold">{codigoPedido(p.numero)}</span>
                      <span className="text-xs text-muted-foreground">{formatFecha(p.creadoEn)} · {p._count.detalles} producto{p._count.detalles === 1 ? "" : "s"}</span>
                      <EstadoPedidoBadge estado={p.estado} />
                      <span className="ml-auto font-semibold">{formatSoles(p.total)}</span>
                      <ArrowRight className="size-4 text-muted-foreground" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section id="cotizaciones" className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold"><FileText className="size-5 text-primary" /> Mis cotizaciones</h2>
              <Button size="sm" variant="outline" nativeButton={false} render={<Link href="/cotizar" />}>Nueva cotización</Button>
            </div>
            {cotizaciones.length === 0 ? (
              <p className="mt-4 text-sm text-muted-foreground">No has solicitado cotizaciones a medida.</p>
            ) : (
              <ul className="mt-4 flex flex-col gap-3">
                {cotizaciones.map((c) => (
                  <li key={c.id} className="rounded-xl border p-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-semibold">{codigoCotizacion(c.id)}</span>
                      <span className="text-sm">{c.tipoMueble}</span>
                      <EstadoCotizacionBadge estado={c.estado} />
                      <span className="ml-auto text-xs text-muted-foreground">{formatFecha(c.creadoEn)}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{c.descripcion}</p>
                    {c.respuesta && (
                      <div className="mt-3 rounded-lg bg-primary/5 p-3 text-sm">
                        <p className="text-xs font-semibold text-primary">
                          Respuesta del taller{c.montoEstimado && ` · Presupuesto ${formatSoles(c.montoEstimado)}`}
                        </p>
                        <p className="mt-1">{c.respuesta}</p>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
