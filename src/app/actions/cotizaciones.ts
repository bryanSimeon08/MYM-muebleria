"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { codigoCotizacion } from "@/lib/format";

type Campos = "nombre" | "email" | "telefono" | "tipoMueble" | "descripcion" | "ancho" | "alto" | "fondo";
export type CotizacionState =
  | { ok: true; codigo: string; resumen: string }
  | { ok?: false; error?: string; fieldErrors?: Partial<Record<Campos, string>> }
  | undefined;

const medida = z
  .union([z.literal(""), z.coerce.number().int("Usa centímetros enteros.").min(20, "Mínimo 20 cm.").max(600, "Máximo 600 cm.")])
  .optional()
  .transform((v) => (v === "" || v === undefined ? null : v));

const schema = z.object({
  nombre: z.string().trim().min(3, "Escribe tu nombre."),
  email: z.string().trim().toLowerCase().email("Correo inválido."),
  telefono: z.string().trim().regex(/^9\d{8}$/, "Celular de 9 dígitos que empiece con 9."),
  tipoMueble: z.string().trim().min(2, "Elige el tipo de mueble."),
  ambiente: z.string().trim().max(80).optional(),
  ancho: medida,
  alto: medida,
  fondo: medida,
  presupuesto: z.string().trim().max(40).optional(),
  descripcion: z.string().trim().min(15, "Cuéntanos un poco más (mínimo 15 caracteres).").max(1500),
});

export async function crearCotizacion(_prev: CotizacionState, formData: FormData): Promise<CotizacionState> {
  const get = (k: string) => formData.get(k) ?? undefined;
  const parsed = schema.safeParse({
    nombre: get("nombre"),
    email: get("email"),
    telefono: get("telefono"),
    tipoMueble: get("tipoMueble"),
    ambiente: get("ambiente") || undefined,
    ancho: get("ancho"),
    alto: get("alto"),
    fondo: get("fondo"),
    presupuesto: get("presupuesto") || undefined,
    descripcion: get("descripcion"),
  });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return {
      fieldErrors: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])) as Partial<Record<Campos, string>>,
    };
  }

  const user = await getCurrentUser();
  const c = await db.cotizacion.create({ data: { ...parsed.data, usuarioId: user?.id ?? null } });
  revalidatePath("/admin/cotizaciones");
  revalidatePath("/cuenta");

  const medidas = [c.ancho, c.alto, c.fondo].every((n) => n) ? ` de ${c.ancho}×${c.alto}×${c.fondo} cm` : "";
  return {
    ok: true,
    codigo: codigoCotizacion(c.id),
    resumen: `Hola, envié la solicitud ${codigoCotizacion(c.id)} desde la web: ${c.tipoMueble}${medidas}. ${c.descripcion}`,
  };
}
