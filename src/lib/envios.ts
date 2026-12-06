/**
 * Tarifas de delivery por distrito (referenciales, desde el taller en
 * Quilmaná). El recojo en taller es gratis. Envío gratis en Cañete desde
 * S/ 1,500 de compra.
 */
export const ZONAS_ENVIO = [
  { distrito: "Quilmaná", costo: 0 },
  { distrito: "Imperial", costo: 20 },
  { distrito: "San Vicente de Cañete", costo: 25 },
  { distrito: "Nuevo Imperial", costo: 25 },
  { distrito: "San Luis", costo: 30 },
  { distrito: "Cerro Azul", costo: 35 },
  { distrito: "Mala", costo: 45 },
  { distrito: "Chilca", costo: 60 },
  { distrito: "Lima Metropolitana", costo: 150 },
] as const;

export const ENVIO_GRATIS_DESDE = 1500;
const ZONAS_SIN_ENVIO_GRATIS = new Set(["Lima Metropolitana", "Chilca", "Mala"]);

export type MetodoEntrega = "DELIVERY" | "RECOJO_TALLER";

export function costoEnvio(metodo: MetodoEntrega, distrito: string | null | undefined, subtotal: number) {
  if (metodo === "RECOJO_TALLER") return 0;
  const zona = ZONAS_ENVIO.find((z) => z.distrito === distrito);
  if (!zona) return null; // distrito fuera de cobertura
  if (subtotal >= ENVIO_GRATIS_DESDE && !ZONAS_SIN_ENVIO_GRATIS.has(zona.distrito)) return 0;
  return zona.costo;
}
