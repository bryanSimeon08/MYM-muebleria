const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
  minimumFractionDigits: 2,
});

/** 1290 → "S/ 1,290.00". Acepta number o Decimal de Prisma (vía toString). */
export function formatSoles(value: number | string | { toString(): string }) {
  return soles.format(Number(typeof value === "number" ? value : value.toString()));
}

const fecha = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "America/Lima",
});
const fechaHora = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Lima",
});

export const formatFecha = (d: Date) => fecha.format(d);
export const formatFechaHora = (d: Date) => fechaHora.format(d);

/** Número correlativo del pedido → "MYM-00012". */
export const codigoPedido = (numero: number) => `MYM-${String(numero).padStart(5, "0")}`;
export const codigoCotizacion = (id: number) => `COT-${String(id).padStart(4, "0")}`;
