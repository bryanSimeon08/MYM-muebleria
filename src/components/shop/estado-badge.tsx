import { cn } from "@/lib/utils";

const PEDIDO: Record<string, { label: string; className: string }> = {
  PENDIENTE_PAGO: { label: "Pendiente de pago", className: "bg-amber-100 text-amber-800" },
  PAGADO: { label: "Pagado", className: "bg-sky-100 text-sky-800" },
  EN_FABRICACION: { label: "En fabricación", className: "bg-violet-100 text-violet-800" },
  LISTO_ENTREGA: { label: "Listo para entrega", className: "bg-teal-100 text-teal-800" },
  ENTREGADO: { label: "Entregado", className: "bg-lime-100 text-lime-800" },
  CANCELADO: { label: "Cancelado", className: "bg-zinc-200 text-zinc-700" },
};

const COTIZACION: Record<string, { label: string; className: string }> = {
  NUEVA: { label: "Nueva", className: "bg-amber-100 text-amber-800" },
  EN_REVISION: { label: "En revisión", className: "bg-sky-100 text-sky-800" },
  RESPONDIDA: { label: "Respondida", className: "bg-lime-100 text-lime-800" },
  CERRADA: { label: "Cerrada", className: "bg-zinc-200 text-zinc-700" },
};

const PAGO: Record<string, { label: string; className: string }> = {
  PENDIENTE: { label: "Pendiente", className: "bg-amber-100 text-amber-800" },
  APROBADO: { label: "Aprobado", className: "bg-lime-100 text-lime-800" },
  RECHAZADO: { label: "Rechazado", className: "bg-red-100 text-red-800" },
};

export const ESTADOS_PEDIDO = Object.entries(PEDIDO).map(([value, v]) => ({ value, label: v.label }));
export const ESTADOS_COTIZACION = Object.entries(COTIZACION).map(([value, v]) => ({ value, label: v.label }));

function Pill({ map, estado }: { map: typeof PEDIDO; estado: string }) {
  const e = map[estado] ?? { label: estado, className: "bg-muted text-muted-foreground" };
  return (
    <span className={cn("inline-flex h-5 items-center rounded-full px-2 text-[11px] font-semibold whitespace-nowrap", e.className)}>
      {e.label}
    </span>
  );
}

export const EstadoPedidoBadge = ({ estado }: { estado: string }) => <Pill map={PEDIDO} estado={estado} />;
export const EstadoCotizacionBadge = ({ estado }: { estado: string }) => <Pill map={COTIZACION} estado={estado} />;
export const EstadoPagoBadge = ({ estado }: { estado: string }) => <Pill map={PAGO} estado={estado} />;
