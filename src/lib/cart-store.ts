"use client";

import { useSyncExternalStore } from "react";

/**
 * Carrito del navegador (localStorage). Solo guarda lo necesario para
 * mostrarlo; al confirmar la compra el servidor vuelve a leer precios y
 * productos de la base de datos, así que un precio alterado aquí no cuenta.
 */
export type CartItem = {
  productoId: number;
  slug: string;
  nombre: string;
  precio: number;
  imagen: string;
  cantidad: number;
};

const KEY = "mym_carrito_v1";
export const MAX_CANTIDAD = 10;
const EMPTY: CartItem[] = [];

let cache: CartItem[] | null = null;
const listeners = new Set<() => void>();

/** Descarta entradas dañadas o de un formato anterior guardadas en el navegador. */
function esItemValido(i: unknown): i is CartItem {
  if (!i || typeof i !== "object") return false;
  const v = i as Record<string, unknown>;
  return (
    Number.isInteger(v.productoId) && (v.productoId as number) > 0 &&
    Number.isInteger(v.cantidad) && (v.cantidad as number) >= 1 &&
    typeof v.slug === "string" && typeof v.nombre === "string" &&
    typeof v.precio === "number" && typeof v.imagen === "string"
  );
}

function read(): CartItem[] {
  if (cache) return cache;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    cache = Array.isArray(parsed)
      ? parsed.filter(esItemValido).map((i) => ({ ...i, cantidad: Math.min(i.cantidad, MAX_CANTIDAD) }))
      : [];
  } catch {
    cache = [];
  }
  return cache!;
}

function write(items: CartItem[]) {
  cache = items;
  localStorage.setItem(KEY, JSON.stringify(items));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export const cart = {
  add(item: Omit<CartItem, "cantidad">, cantidad = 1) {
    const items = read();
    const found = items.find((i) => i.productoId === item.productoId);
    write(
      found
        ? items.map((i) =>
            i.productoId === item.productoId
              ? { ...i, ...item, cantidad: Math.min(MAX_CANTIDAD, i.cantidad + cantidad) }
              : i,
          )
        : [...items, { ...item, cantidad: Math.min(MAX_CANTIDAD, cantidad) }],
    );
  },
  setCantidad(productoId: number, cantidad: number) {
    if (cantidad <= 0) return cart.remove(productoId);
    write(read().map((i) => (i.productoId === productoId ? { ...i, cantidad: Math.min(MAX_CANTIDAD, cantidad) } : i)));
  },
  remove(productoId: number) {
    write(read().filter((i) => i.productoId !== productoId));
  },
  clear() {
    write([]);
  },
};

export function useCart() {
  const items = useSyncExternalStore(subscribe, read, () => EMPTY);
  const count = items.reduce((n, i) => n + i.cantidad, 0);
  const subtotal = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  return { items, count, subtotal };
}
