import type { Metadata } from "next";
import { getSession } from "@/lib/auth/dal";
import { CartView } from "./cart-view";

export const metadata: Metadata = { title: "Carrito | M&M Mueblería" };

export default async function CarritoPage() {
  const session = await getSession();
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Tu carrito</h1>
      <CartView loggedIn={!!session} />
    </div>
  );
}
