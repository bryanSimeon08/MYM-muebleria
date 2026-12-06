import Link from "next/link";
import { MessageCircle, Mail, Ruler } from "lucide-react";
import { db } from "@/lib/db";
import { codigoCotizacion, formatFechaHora } from "@/lib/format";
import { EstadoCotizacionBadge, ESTADOS_COTIZACION } from "@/components/shop/estado-badge";
import type { EstadoCotizacion } from "@/generated/prisma/client";
import { cn } from "@/lib/utils";
import { RespondForm } from "./respond-form";

export default async function AdminCotizacionesPage({ searchParams }: PageProps<"/admin/cotizaciones">) {
  const { estado } = await searchParams;
  const filtro = ESTADOS_COTIZACION.some((e) => e.value === estado) ? (estado as EstadoCotizacion) : undefined;
  const cotizaciones = await db.cotizacion.findMany({
    where: filtro ? { estado: filtro } : undefined,
    orderBy: [{ estado: "asc" }, { creadoEn: "desc" }],
  });

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold">Cotizaciones a medida</h1>
      <p className="text-sm text-muted-foreground">Solicitudes enviadas desde el formulario «Cotizar». La respuesta le aparece al cliente en su cuenta.</p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href="/admin/cotizaciones" className={cn("rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-foreground/10", !filtro ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}>
          Todas
        </Link>
        {ESTADOS_COTIZACION.map((e) => (
          <Link
            key={e.value}
            href={`/admin/cotizaciones?estado=${e.value}`}
            className={cn("rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-foreground/10", filtro === e.value ? "bg-primary text-primary-foreground" : "bg-card hover:bg-muted")}
          >
            {e.label}
          </Link>
        ))}
      </div>

      <ul className="mt-4 flex flex-col gap-4">
        {cotizaciones.map((c) => {
          const wa = `https://wa.me/51${c.telefono}?text=${encodeURIComponent(`Hola ${c.nombre.split(" ")[0]}, te escribimos de M&M Mueblería por tu cotización ${codigoCotizacion(c.id)} (${c.tipoMueble}).`)}`;
          return (
            <li key={c.id} className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{codigoCotizacion(c.id)}</span>
                <EstadoCotizacionBadge estado={c.estado} />
                <span className="font-semibold">{c.tipoMueble}</span>
                {c.ambiente && <span className="text-sm text-muted-foreground">· {c.ambiente}</span>}
                <span className="ml-auto text-xs text-muted-foreground">{formatFechaHora(c.creadoEn)}</span>
              </div>
              <p className="mt-2 text-sm">{c.descripcion}</p>
              <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                {(c.ancho || c.alto || c.fondo) && (
                  <span className="flex items-center gap-1"><Ruler className="size-3.5" /> {c.ancho ?? "?"} × {c.alto ?? "?"} × {c.fondo ?? "?"} cm</span>
                )}
                {c.presupuesto && <span>Presupuesto: {c.presupuesto}</span>}
                <span>{c.nombre}</span>
                <a href={`mailto:${c.email}`} className="flex items-center gap-1 hover:text-foreground"><Mail className="size-3.5" /> {c.email}</a>
                <a href={wa} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 font-semibold text-primary hover:underline">
                  <MessageCircle className="size-3.5" /> {c.telefono}
                </a>
              </div>
              <RespondForm id={c.id} estado={c.estado} montoEstimado={c.montoEstimado ? Number(c.montoEstimado) : null} respuesta={c.respuesta} />
            </li>
          );
        })}
        {cotizaciones.length === 0 && <li className="rounded-xl bg-card p-8 text-center text-sm text-muted-foreground ring-1 ring-foreground/10">No hay cotizaciones.</li>}
      </ul>
    </div>
  );
}
