import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/dal";
import { mercadoPagoHabilitado } from "@/lib/pagos/mercadopago";
import { CheckoutForm } from "./checkout-form";

export const metadata: Metadata = { title: "Finalizar compra | M&M Mueblería" };

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Finalizar compra</h1>
      <p className="mt-1 text-sm text-muted-foreground">Comprando como {user.email}</p>
      <CheckoutForm
        user={{ nombre: user.nombre, telefono: user.telefono }}
        pasarela={mercadoPagoHabilitado() ? "mercadopago" : "simulada"}
      />
    </div>
  );
}
