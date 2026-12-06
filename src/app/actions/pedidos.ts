"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { ZONAS_ENVIO, costoEnvio } from "@/lib/envios";
import { iniciarPago, registrarResultadoPago } from "@/lib/pagos";
import { luhnValido, marcaTarjeta, soloDigitos, vencimientoValido } from "@/lib/pagos/tarjeta";

type Campos = "nombreContacto" | "telefono" | "distrito" | "direccion" | "items";
export type CheckoutState = { error?: string; fieldErrors?: Partial<Record<Campos, string>> } | undefined;

const distritos = ZONAS_ENVIO.map((z) => z.distrito) as [string, ...string[]];

const checkoutSchema = z
  .object({
    items: z
      .array(z.object({ productoId: z.number().int().positive(), cantidad: z.number().int().min(1).max(10) }))
      .min(1, "Tu carrito está vacío.")
      .max(30),
    nombreContacto: z.string().trim().min(3, "Escribe el nombre de quien recibe."),
    telefono: z.string().trim().regex(/^9\d{8}$/, "Celular de 9 dígitos que empiece con 9."),
    metodoEntrega: z.enum(["DELIVERY", "RECOJO_TALLER"]),
    distrito: z.string().optional(),
    direccion: z.string().trim().optional(),
    referencia: z.string().trim().max(200).optional(),
    notas: z.string().trim().max(500).optional(),
  })
  .superRefine((v, ctx) => {
    if (v.metodoEntrega !== "DELIVERY") return;
    if (!v.distrito || !distritos.includes(v.distrito)) {
      ctx.addIssue({ code: "custom", path: ["distrito"], message: "Elige un distrito de la lista." });
    }
    if (!v.direccion || v.direccion.length < 5) {
      ctx.addIssue({ code: "custom", path: ["direccion"], message: "Escribe la dirección de entrega." });
    }
  });

export async function crearPedido(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?next=/checkout");

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    items = [];
  }
  const parsed = checkoutSchema.safeParse({
    items,
    nombreContacto: formData.get("nombreContacto"),
    telefono: formData.get("telefono"),
    metodoEntrega: formData.get("metodoEntrega"),
    distrito: formData.get("distrito") ?? undefined,
    direccion: formData.get("direccion") ?? undefined,
    referencia: formData.get("referencia") || undefined,
    notas: formData.get("notas") || undefined,
  });
  if (!parsed.success) {
    const f = z.flattenError(parsed.error).fieldErrors;
    const vacio = "Tu carrito está vacío.";
    return {
      // Los detalles técnicos de zod (en inglés) no se muestran al cliente.
      error: f.items ? (f.items[0] === vacio ? vacio : "Tu carrito tiene datos no válidos. Vacíalo y vuelve a agregar los productos.") : undefined,
      fieldErrors: {
        nombreContacto: f.nombreContacto?.[0],
        telefono: f.telefono?.[0],
        distrito: f.distrito?.[0],
        direccion: f.direccion?.[0],
      },
    };
  }
  const v = parsed.data;

  // Precios y disponibilidad salen de la BD, nunca del carrito del navegador.
  const ids = [...new Set(v.items.map((i) => i.productoId))];
  const productos = await db.producto.findMany({ where: { id: { in: ids }, activo: true } });
  if (productos.length !== ids.length) {
    return { error: "Algunos productos de tu carrito ya no están disponibles. Revisa el carrito y vuelve a intentarlo." };
  }
  const porId = new Map(productos.map((p) => [p.id, p]));
  const cantidades = new Map<number, number>();
  for (const i of v.items) cantidades.set(i.productoId, Math.min(10, (cantidades.get(i.productoId) ?? 0) + i.cantidad));

  const detalles = [...cantidades].map(([productoId, cantidad]) => {
    const p = porId.get(productoId)!;
    const precio = Number(p.precio);
    return { productoId, nombreProducto: p.nombre, precioUnitario: precio, cantidad, subtotal: precio * cantidad };
  });
  const subtotal = detalles.reduce((s, d) => s + d.subtotal, 0);
  const envio = costoEnvio(v.metodoEntrega, v.distrito, subtotal);
  if (envio === null) return { fieldErrors: { distrito: "No llegamos a ese distrito." } };

  const esDelivery = v.metodoEntrega === "DELIVERY";
  const pedido = await db.pedido.create({
    data: {
      usuarioId: user.id,
      metodoEntrega: v.metodoEntrega,
      nombreContacto: v.nombreContacto,
      telefono: v.telefono,
      distrito: esDelivery ? v.distrito : null,
      direccion: esDelivery ? v.direccion : null,
      referencia: esDelivery ? v.referencia : null,
      notas: v.notas,
      subtotal,
      costoEnvio: envio,
      total: subtotal + envio,
      detalles: { create: detalles },
    },
  });

  let destino: string;
  try {
    destino = await iniciarPago(pedido.id);
  } catch (e) {
    console.error("No se pudo iniciar el pago", e);
    destino = `/cuenta/pedidos/${pedido.numero}?pago=error`;
  }
  revalidatePath("/cuenta");
  redirect(destino);
}

async function pedidoPropioPendiente(pedidoId: string) {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar");
  const pedido = await db.pedido.findUnique({ where: { id: pedidoId } });
  if (!pedido || pedido.usuarioId !== user.id) throw new Error("Pedido no encontrado.");
  return pedido;
}

export async function reintentarPago(pedidoId: string) {
  const pedido = await pedidoPropioPendiente(pedidoId);
  if (pedido.estado !== "PENDIENTE_PAGO") redirect(`/cuenta/pedidos/${pedido.numero}`);
  let destino: string;
  try {
    destino = await iniciarPago(pedido.id);
  } catch (e) {
    console.error("No se pudo iniciar el pago", e);
    destino = `/cuenta/pedidos/${pedido.numero}?pago=error`;
  }
  redirect(destino);
}

export async function cancelarPedido(pedidoId: string) {
  const pedido = await pedidoPropioPendiente(pedidoId);
  if (pedido.estado === "PENDIENTE_PAGO") {
    await db.pedido.update({ where: { id: pedido.id }, data: { estado: "CANCELADO" } });
  }
  revalidatePath("/cuenta");
  redirect(`/cuenta/pedidos/${pedido.numero}`);
}

export type PagoSimuladoState = {
  error?: string;
  fieldErrors?: Partial<Record<"titular" | "numero" | "vencimiento" | "cvv" | "celular" | "codigo", string>>;
} | undefined;

const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Pasarela simulada: valida los datos como lo haría un procesador real y
 * aprueba o rechaza según las tarjetas de prueba. No guarda número ni CVV.
 */
export async function pagarSimulado(
  pedidoId: string,
  _prev: PagoSimuladoState,
  formData: FormData,
): Promise<PagoSimuladoState> {
  const pedido = await pedidoPropioPendiente(pedidoId);
  if (pedido.estado !== "PENDIENTE_PAGO") redirect(`/pago/resultado?pedido=${pedido.id}`);

  const medio = formData.get("medio") === "yape" ? "yape" : "tarjeta";
  const fe: NonNullable<PagoSimuladoState>["fieldErrors"] = {};
  let aprobado = true;
  let detalle = "Pago aprobado";
  let metodo: string;
  let ultimos4: string | null = null;

  if (medio === "tarjeta") {
    const titular = String(formData.get("titular") ?? "").trim();
    const numero = soloDigitos(String(formData.get("numero") ?? ""));
    const vencimiento = String(formData.get("vencimiento") ?? "");
    const cvv = soloDigitos(String(formData.get("cvv") ?? ""));
    const marca = marcaTarjeta(numero);
    if (titular.length < 3) fe.titular = "Escribe el nombre como figura en la tarjeta.";
    if (!luhnValido(numero) || !marca) fe.numero = "Número de tarjeta inválido.";
    if (!vencimientoValido(vencimiento)) fe.vencimiento = "Fecha vencida o inválida (MM/AA).";
    if (!/^\d{3,4}$/.test(cvv) || (marca === "amex" ? cvv.length !== 4 : cvv.length !== 3)) fe.cvv = "CVV inválido.";
    if (Object.keys(fe).length) return { fieldErrors: fe };
    metodo = marca!;
    ultimos4 = numero.slice(-4);
    if (numero.endsWith("0002")) {
      aprobado = false;
      detalle = "Fondos insuficientes";
    }
  } else {
    const celular = soloDigitos(String(formData.get("celular") ?? ""));
    const codigo = soloDigitos(String(formData.get("codigo") ?? ""));
    if (!/^9\d{8}$/.test(celular)) fe.celular = "Celular de 9 dígitos asociado a Yape.";
    if (!/^\d{6}$/.test(codigo)) fe.codigo = "El código de aprobación tiene 6 dígitos.";
    if (Object.keys(fe).length) return { fieldErrors: fe };
    metodo = "yape";
    ultimos4 = celular.slice(-4);
    if (codigo === "000000") {
      aprobado = false;
      detalle = "Código de aprobación vencido";
    }
  }

  await espera(900); // simula la respuesta del procesador
  await registrarResultadoPago({
    pedidoId: pedido.id,
    proveedor: "SIMULADO",
    estado: aprobado ? "APROBADO" : "RECHAZADO",
    monto: Number(pedido.total),
    idTransaccion: `SIM-${randomBytes(5).toString("hex").toUpperCase()}`,
    metodo,
    ultimos4,
    detalle,
  });

  if (!aprobado) {
    return { error: `Pago rechazado: ${detalle.toLowerCase()}. Prueba con otro medio de pago.` };
  }
  revalidatePath("/cuenta");
  revalidatePath("/admin");
  redirect(`/pago/resultado?pedido=${pedido.id}`);
}
