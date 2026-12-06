"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth/dal";

/* Todas las acciones de esta página empiezan con requireAdmin(): aunque la
 * interfaz esté oculta para un cliente, una petición directa también se
 * rechaza en el servidor. */

const ESTADOS_PEDIDO = ["PENDIENTE_PAGO", "PAGADO", "EN_FABRICACION", "LISTO_ENTREGA", "ENTREGADO", "CANCELADO"] as const;
const ESTADOS_COTIZACION = ["NUEVA", "EN_REVISION", "RESPONDIDA", "CERRADA"] as const;

export async function cambiarEstadoPedido(pedidoId: string, formData: FormData) {
  await requireAdmin();
  const estado = z.enum(ESTADOS_PEDIDO).parse(formData.get("estado"));
  await db.pedido.update({ where: { id: pedidoId }, data: { estado } });
  revalidatePath("/admin", "layout");
  revalidatePath("/cuenta", "layout");
}

export type CotizacionAdminState = { ok?: boolean; error?: string } | undefined;

export async function responderCotizacion(
  id: number,
  _prev: CotizacionAdminState,
  formData: FormData,
): Promise<CotizacionAdminState> {
  await requireAdmin();
  const parsed = z
    .object({
      estado: z.enum(ESTADOS_COTIZACION),
      montoEstimado: z.union([z.literal(""), z.coerce.number().min(0).max(100000)]),
      respuesta: z.string().trim().max(2000),
    })
    .safeParse({
      estado: formData.get("estado"),
      montoEstimado: formData.get("montoEstimado") ?? "",
      respuesta: formData.get("respuesta") ?? "",
    });
  if (!parsed.success) return { error: "Revisa el monto y la respuesta." };
  const { estado, montoEstimado, respuesta } = parsed.data;
  if (estado === "RESPONDIDA" && !respuesta) return { error: "Escribe la respuesta para el cliente." };

  await db.cotizacion.update({
    where: { id },
    data: { estado, respuesta: respuesta || null, montoEstimado: montoEstimado === "" ? null : montoEstimado },
  });
  revalidatePath("/admin", "layout");
  revalidatePath("/cuenta");
  return { ok: true };
}

export type ProductoState = { error?: string; fieldErrors?: Record<string, string | undefined> } | undefined;

const slugify = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const precio = z.coerce.number({ message: "Ingresa un número." }).min(1, "Debe ser mayor a 0.").max(100000);

const productoSchema = z.object({
  nombre: z.string().trim().min(3, "Nombre muy corto.").max(100),
  categoriaId: z.coerce.number().int().positive("Elige una categoría."),
  descripcion: z.string().trim().min(10, "Describe el producto.").max(2000),
  precio,
  precioAnterior: z.union([z.literal(""), precio]).transform((v) => (v === "" ? null : v)),
  stock: z.coerce.number().int("Stock entero.").min(0).max(9999),
  medidas: z.string().trim().min(2, "Indica las medidas.").max(120),
  material: z.string().trim().min(1, "Indica el material.").max(120),
  color: z.string().trim().min(1, "Indica el color.").max(60),
  tiempoEntrega: z.string().trim().min(3, "Indica el tiempo de entrega.").max(80),
  imagenes: z
    .array(z.string().regex(/^\/(images|uploads)\/[\w\-.]+$/, "Ruta de imagen inválida."))
    .min(1, "Elige al menos una imagen."),
  destacado: z.boolean(),
  activo: z.boolean(),
});

export async function guardarProducto(
  id: number | null,
  _prev: ProductoState,
  formData: FormData,
): Promise<ProductoState> {
  await requireAdmin();
  const parsed = productoSchema.safeParse({
    nombre: formData.get("nombre"),
    categoriaId: formData.get("categoriaId"),
    descripcion: formData.get("descripcion"),
    precio: formData.get("precio"),
    precioAnterior: formData.get("precioAnterior") ?? "",
    stock: formData.get("stock"),
    medidas: formData.get("medidas"),
    material: formData.get("material"),
    color: formData.get("color"),
    tiempoEntrega: formData.get("tiempoEntrega"),
    imagenes: formData.getAll("imagenes").map(String),
    destacado: formData.get("destacado") === "on",
    activo: formData.get("activo") === "on",
  });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    return {
      error: "Revisa los campos marcados.",
      fieldErrors: Object.fromEntries(Object.entries(f).map(([k, v]) => [k, v?.[0]])),
    };
  }
  const data = parsed.data;
  if (data.precioAnterior !== null && data.precioAnterior <= data.precio) {
    return { fieldErrors: { precioAnterior: "El precio anterior debe ser mayor al precio actual (oferta)." } };
  }

  if (id === null) {
    let slug = slugify(data.nombre);
    if (await db.producto.findUnique({ where: { slug } })) slug = `${slug}-${Date.now().toString(36)}`;
    await db.producto.create({ data: { ...data, slug } });
  } else {
    await db.producto.update({ where: { id }, data });
  }
  revalidatePath("/", "layout");
  redirect("/admin/productos");
}

export async function alternarProductoActivo(id: number) {
  await requireAdmin();
  const p = await db.producto.findUniqueOrThrow({ where: { id }, select: { activo: true } });
  await db.producto.update({ where: { id }, data: { activo: !p.activo } });
  revalidatePath("/", "layout");
}
