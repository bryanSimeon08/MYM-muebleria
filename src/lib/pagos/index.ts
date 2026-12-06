import "server-only";
import { db } from "@/lib/db";
import { codigoPedido } from "@/lib/format";
import type { EstadoPago, ProveedorPago } from "@/generated/prisma/client";
import { crearPreferencia, mercadoPagoHabilitado, obtenerPago } from "@/lib/pagos/mercadopago";

/**
 * Lógica de pagos común a las dos pasarelas (Mercado Pago y simulada).
 * La regla central: un pedido solo pasa a PAGADO cuando un pago APROBADO
 * por el monto exacto del pedido queda registrado, y eso ocurre una sola vez.
 */

/** Crea el intento de pago y devuelve a dónde enviar al cliente. */
export async function iniciarPago(pedidoId: string) {
  const pedido = await db.pedido.findUniqueOrThrow({
    where: { id: pedidoId },
    include: { detalles: true, usuario: { select: { nombre: true, email: true } } },
  });
  if (pedido.estado !== "PENDIENTE_PAGO") throw new Error("El pedido ya no está pendiente de pago.");

  if (mercadoPagoHabilitado()) {
    const items = pedido.detalles.map((d) => ({
      id: String(d.productoId),
      title: d.nombreProducto,
      quantity: d.cantidad,
      unit_price: Number(d.precioUnitario),
    }));
    if (Number(pedido.costoEnvio) > 0) {
      items.push({ id: "envio", title: `Delivery a ${pedido.distrito}`, quantity: 1, unit_price: Number(pedido.costoEnvio) });
    }
    const { preferenceId, url } = await crearPreferencia({
      pedidoId: pedido.id,
      numero: codigoPedido(pedido.numero),
      items,
      payer: { name: pedido.usuario.nombre, email: pedido.usuario.email },
    });
    await db.pago.create({
      data: { pedidoId, proveedor: "MERCADO_PAGO", monto: pedido.total, referenciaExterna: preferenceId },
    });
    return url;
  }

  const pendiente = await db.pago.findFirst({
    where: { pedidoId, proveedor: "SIMULADO", estado: "PENDIENTE" },
  });
  if (!pendiente) {
    await db.pago.create({ data: { pedidoId, proveedor: "SIMULADO", monto: pedido.total } });
  }
  return `/pago/simulado/${pedido.id}`;
}

type ResultadoPago = {
  pedidoId: string;
  proveedor: ProveedorPago;
  estado: EstadoPago;
  monto: number;
  idTransaccion: string;
  metodo?: string | null;
  ultimos4?: string | null;
  detalle?: string | null;
};

/** Registra el resultado de un pago (idempotente por idTransaccion). */
export async function registrarResultadoPago(r: ResultadoPago) {
  return db.$transaction(async (tx) => {
    const pedido = await tx.pedido.findUniqueOrThrow({
      where: { id: r.pedidoId },
      include: { detalles: true },
    });

    let estado = r.estado;
    let detalle = r.detalle ?? null;
    if (estado === "APROBADO" && Math.abs(r.monto - Number(pedido.total)) > 0.01) {
      estado = "RECHAZADO";
      detalle = `El monto pagado (${r.monto}) no coincide con el total del pedido (${pedido.total}).`;
    }

    const data = {
      estado,
      monto: r.monto,
      idTransaccion: r.idTransaccion,
      metodo: r.metodo ?? null,
      ultimos4: r.ultimos4 ?? null,
      detalle,
    };

    // Reutiliza el intento pendiente de la misma pasarela o el ya registrado
    // con este id (Mercado Pago puede avisar varias veces del mismo pago).
    const existente =
      (await tx.pago.findUnique({ where: { idTransaccion: r.idTransaccion } })) ??
      (await tx.pago.findFirst({
        where: { pedidoId: r.pedidoId, proveedor: r.proveedor, estado: "PENDIENTE", idTransaccion: null },
        orderBy: { creadoEn: "desc" },
      }));

    const pago = existente
      ? await tx.pago.update({ where: { id: existente.id }, data })
      : await tx.pago.create({ data: { ...data, pedidoId: r.pedidoId, proveedor: r.proveedor } });

    if (estado === "APROBADO" && pedido.estado === "PENDIENTE_PAGO") {
      await tx.pedido.update({ where: { id: pedido.id }, data: { estado: "PAGADO" } });
      for (const d of pedido.detalles) {
        const prod = await tx.producto.findUnique({ where: { id: d.productoId }, select: { stock: true } });
        if (prod) {
          await tx.producto.update({
            where: { id: d.productoId },
            data: { stock: Math.max(0, prod.stock - d.cantidad) },
          });
        }
      }
    }
    return pago;
  });
}

const ESTADOS_MP: Record<string, EstadoPago> = {
  approved: "APROBADO",
  authorized: "PENDIENTE",
  pending: "PENDIENTE",
  in_process: "PENDIENTE",
  in_mediation: "PENDIENTE",
  rejected: "RECHAZADO",
  cancelled: "RECHAZADO",
  refunded: "RECHAZADO",
  charged_back: "RECHAZADO",
};

/** Consulta un pago en Mercado Pago (fuente de verdad) y lo registra. */
export async function sincronizarPagoMercadoPago(paymentId: string) {
  const p = await obtenerPago(paymentId);
  if (!p.external_reference) return null;
  const pedido = await db.pedido.findUnique({ where: { id: p.external_reference } });
  if (!pedido) return null;
  await registrarResultadoPago({
    pedidoId: pedido.id,
    proveedor: "MERCADO_PAGO",
    estado: ESTADOS_MP[p.status] ?? "PENDIENTE",
    monto: p.transaction_amount,
    idTransaccion: String(p.id),
    metodo: p.payment_method_id,
    ultimos4: p.card?.last_four_digits ?? null,
    detalle: p.status_detail,
  });
  return pedido.id;
}
