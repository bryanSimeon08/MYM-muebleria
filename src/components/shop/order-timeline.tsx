import { Check, CreditCard, Hammer, PackageCheck, Home, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const PASOS = [
  { estado: "PENDIENTE_PAGO", label: "Pedido registrado", icon: CreditCard },
  { estado: "PAGADO", label: "Pago confirmado", icon: Check },
  { estado: "EN_FABRICACION", label: "En fabricación", icon: Hammer },
  { estado: "LISTO_ENTREGA", label: "Listo para entrega", icon: PackageCheck },
  { estado: "ENTREGADO", label: "Entregado", icon: Home },
] as const;

/** Seguimiento del pedido: muestra en qué etapa del taller está. */
export function OrderTimeline({ estado }: { estado: string }) {
  if (estado === "CANCELADO") {
    return (
      <p className="flex items-center gap-2 rounded-xl bg-muted p-4 text-sm text-muted-foreground">
        <XCircle className="size-5" /> Este pedido fue cancelado.
      </p>
    );
  }
  const actual = PASOS.findIndex((p) => p.estado === estado);
  return (
    <ol className="grid grid-cols-5 gap-1" aria-label="Seguimiento del pedido">
      {PASOS.map((p, i) => {
        const hecho = i <= actual;
        return (
          <li key={p.estado} className="flex flex-col items-center text-center" aria-current={i === actual ? "step" : undefined}>
            <div className="flex w-full items-center">
              <span className={cn("h-0.5 flex-1", i === 0 ? "invisible" : hecho ? "bg-primary" : "bg-border")} />
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border-2",
                  hecho ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background text-muted-foreground",
                  i === actual && "ring-4 ring-primary/20",
                )}
              >
                <p.icon className="size-4" />
              </span>
              <span className={cn("h-0.5 flex-1", i === PASOS.length - 1 ? "invisible" : i < actual ? "bg-primary" : "bg-border")} />
            </div>
            <span className={cn("mt-2 text-[11px] leading-tight", hecho ? "font-semibold text-foreground" : "text-muted-foreground")}>
              {p.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
