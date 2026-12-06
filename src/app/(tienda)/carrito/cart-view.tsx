"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cart, useCart, MAX_CANTIDAD } from "@/lib/cart-store";
import { formatSoles } from "@/lib/format";
import { ENVIO_GRATIS_DESDE } from "@/lib/envios";

export function CartView({ loggedIn }: { loggedIn: boolean }) {
  const { items, count, subtotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
        <ShoppingBag className="size-12 text-muted-foreground" />
        <p className="mt-4 text-lg font-semibold">Tu carrito está vacío</p>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          Explora nuestros roperos, camas, reposteros, closets y cocinas fabricados en el taller.
        </p>
        <Button className="mt-5" size="lg" nativeButton={false} render={<Link href="/tienda" />}>
          Ir a la tienda
        </Button>
      </div>
    );
  }

  const faltaParaGratis = ENVIO_GRATIS_DESDE - subtotal;

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
      <ul className="flex flex-col gap-3" aria-label="Productos en el carrito">
        {items.map((i) => (
          <li key={i.productoId} className="flex gap-4 rounded-xl bg-card p-3 ring-1 ring-foreground/10">
            <Link href={`/tienda/${i.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-lg bg-muted">
              <Image src={i.imagen} alt={i.nombre} fill sizes="96px" className="object-cover" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-2">
                <Link href={`/tienda/${i.slug}`} className="text-sm font-semibold hover:text-primary">
                  {i.nombre}
                </Link>
                <button
                  type="button"
                  onClick={() => cart.remove(i.productoId)}
                  className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  aria-label={`Quitar ${i.nombre}`}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
              <p className="text-xs text-muted-foreground">{formatSoles(i.precio)} c/u</p>
              <div className="mt-auto flex items-center justify-between pt-2">
                <div className="flex items-center rounded-lg border" role="group" aria-label={`Cantidad de ${i.nombre}`}>
                  <button
                    type="button"
                    onClick={() => cart.setCantidad(i.productoId, i.cantidad - 1)}
                    className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground"
                    aria-label="Quitar uno"
                  >
                    <Minus className="size-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-semibold tabular-nums">{i.cantidad}</span>
                  <button
                    type="button"
                    onClick={() => cart.setCantidad(i.productoId, i.cantidad + 1)}
                    disabled={i.cantidad >= MAX_CANTIDAD}
                    className="flex size-8 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
                    aria-label="Agregar uno"
                  >
                    <Plus className="size-3.5" />
                  </button>
                </div>
                <p className="font-heading font-bold">{formatSoles(i.precio * i.cantidad)}</p>
              </div>
            </div>
          </li>
        ))}
        <li>
          <button type="button" onClick={() => cart.clear()} className="text-xs text-muted-foreground hover:text-destructive hover:underline">
            Vaciar carrito
          </button>
        </li>
      </ul>

      <aside className="h-fit rounded-2xl bg-card p-5 ring-1 ring-foreground/10 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Resumen</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Productos ({count})</dt>
            <dd className="font-medium">{formatSoles(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Envío</dt>
            <dd className="text-muted-foreground">Se calcula al pagar</dd>
          </div>
        </dl>
        <div className="mt-4 flex justify-between border-t pt-4">
          <span className="font-semibold">Subtotal</span>
          <span className="font-heading text-xl font-extrabold text-primary">{formatSoles(subtotal)}</span>
        </div>
        <p className="mt-3 flex items-start gap-2 rounded-lg bg-secondary/60 p-2.5 text-xs text-secondary-foreground">
          <Truck className="mt-0.5 size-4 shrink-0" />
          {faltaParaGratis > 0
            ? `Te faltan ${formatSoles(faltaParaGratis)} para el delivery gratis en Cañete.`
            : "¡Tienes delivery gratis en Cañete!"}
        </p>
        <Button
          size="lg"
          className="mt-4 h-11 w-full shadow-md shadow-primary/20"
          nativeButton={false}
          render={<Link href={loggedIn ? "/checkout" : "/ingresar?next=/checkout"} />}
        >
          {loggedIn ? "Continuar con la compra" : "Ingresa para comprar"}
          <ArrowRight className="size-4" />
        </Button>
        <Link href="/tienda" className="mt-3 block text-center text-xs text-muted-foreground hover:text-foreground">
          Seguir comprando
        </Link>
      </aside>
    </div>
  );
}
