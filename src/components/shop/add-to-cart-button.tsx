"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ShoppingCart, Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cart, MAX_CANTIDAD, type CartItem } from "@/lib/cart-store";

type Props = {
  item: Omit<CartItem, "cantidad">;
  compact?: boolean;
};

export function AddToCartButton({ item, compact }: Props) {
  const [added, setAdded] = useState(false);
  const [cantidad, setCantidad] = useState(1);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2500);
    return () => clearTimeout(t);
  }, [added]);

  const add = () => {
    cart.add(item, compact ? 1 : cantidad);
    setAdded(true);
  };

  if (compact) {
    return (
      <Button size="sm" onClick={add} aria-label={`Agregar ${item.nombre} al carrito`} className="shrink-0">
        {added ? <Check className="size-3.5" /> : <ShoppingCart className="size-3.5" />}
        {added ? "Agregado" : "Agregar"}
      </Button>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border bg-background" role="group" aria-label="Cantidad">
          <button
            type="button"
            onClick={() => setCantidad((c) => Math.max(1, c - 1))}
            className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            disabled={cantidad <= 1}
            aria-label="Quitar uno"
          >
            <Minus className="size-4" />
          </button>
          <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">
            {cantidad}
          </span>
          <button
            type="button"
            onClick={() => setCantidad((c) => Math.min(MAX_CANTIDAD, c + 1))}
            className="flex size-10 items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40"
            disabled={cantidad >= MAX_CANTIDAD}
            aria-label="Agregar uno"
          >
            <Plus className="size-4" />
          </button>
        </div>
        <Button size="lg" onClick={add} className="h-10 flex-1 px-5 shadow-md shadow-primary/20 sm:flex-none">
          {added ? <Check className="size-4" /> : <ShoppingCart className="size-4" />}
          {added ? "¡Agregado al carrito!" : "Agregar al carrito"}
        </Button>
      </div>
      {added && (
        <p className="text-sm text-muted-foreground" role="status">
          Listo.{" "}
          <Link href="/carrito" className="font-semibold text-primary hover:underline">
            Ver carrito y pagar →
          </Link>
        </p>
      )}
    </div>
  );
}
