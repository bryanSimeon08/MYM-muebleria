"use client";

import { useEffect } from "react";
import { cart } from "@/lib/cart-store";

/** Vacía el carrito del navegador cuando el pedido ya quedó en la BD. */
export function ClearCart() {
  useEffect(() => {
    cart.clear();
  }, []);
  return null;
}
