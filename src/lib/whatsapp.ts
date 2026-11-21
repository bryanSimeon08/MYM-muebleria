import { company } from "@/data/company";

export const DEFAULT_WHATSAPP_MESSAGE = "Hola, quisiera cotizar un mueble a medida.";

/** Enlace wa.me al primer número de la empresa con un mensaje prellenado. */
export function whatsappHref(message: string = DEFAULT_WHATSAPP_MESSAGE) {
  const digits = company.whatsapp[0].replace(/\D/g, "");
  return `https://wa.me/51${digits}?text=${encodeURIComponent(message)}`;
}
