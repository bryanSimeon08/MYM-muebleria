"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Lock, Loader2, Truck, Store, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, FormAlert } from "@/components/ui/field";
import { useCart } from "@/lib/cart-store";
import { formatSoles } from "@/lib/format";
import { ZONAS_ENVIO, costoEnvio, type MetodoEntrega } from "@/lib/envios";
import { crearPedido } from "@/app/actions/pedidos";
import { cn } from "@/lib/utils";
import { submitWithoutReset } from "@/lib/submit-without-reset";

type Props = {
  user: { nombre: string; telefono: string | null };
  pasarela: "mercadopago" | "simulada";
};

export function CheckoutForm({ user, pasarela }: Props) {
  const { items, subtotal } = useCart();
  const [state, action, pending] = useActionState(crearPedido, undefined);
  const [metodo, setMetodo] = useState<MetodoEntrega>("DELIVERY");
  const [distrito, setDistrito] = useState<string>(ZONAS_ENVIO[0].distrito);
  const fe = state?.fieldErrors;

  if (items.length === 0) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed bg-card p-10 text-center">
        <p className="font-semibold">No hay productos en tu carrito.</p>
        <Button className="mt-4" nativeButton={false} render={<Link href="/tienda" />}>
          Ir a la tienda
        </Button>
      </div>
    );
  }

  const envio = costoEnvio(metodo, distrito, subtotal) ?? 0;
  const total = subtotal + envio;

  return (
    <form action={action} onSubmit={submitWithoutReset(action)} className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]" noValidate>
      <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ productoId: i.productoId, cantidad: i.cantidad })))} />
      <div className="flex flex-col gap-6">
        {state?.error && <FormAlert>{state.error}</FormAlert>}

        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-bold">1. Datos de contacto</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field id="nombreContacto" label="Nombre de quien recibe" error={fe?.nombreContacto}>
              <Input id="nombreContacto" name="nombreContacto" defaultValue={user.nombre} autoComplete="name" aria-invalid={!!fe?.nombreContacto} />
            </Field>
            <Field id="telefono" label="Celular / WhatsApp" error={fe?.telefono}>
              <Input id="telefono" name="telefono" type="tel" inputMode="numeric" maxLength={9} placeholder="9XXXXXXXX" defaultValue={user.telefono ?? ""} autoComplete="tel-national" aria-invalid={!!fe?.telefono} />
            </Field>
          </div>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-bold">2. Entrega</h2>
          <fieldset className="mt-4 grid gap-3 sm:grid-cols-2">
            <legend className="sr-only">Método de entrega</legend>
            {([
              { value: "DELIVERY", icon: Truck, title: "Delivery a domicilio", desc: "Cañete y Lima. Incluye subida al piso." },
              { value: "RECOJO_TALLER", icon: Store, title: "Recojo en el taller", desc: "Quilmaná, Cañete · gratis." },
            ] as const).map((o) => (
              <label
                key={o.value}
                className={cn(
                  "flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors",
                  metodo === o.value ? "border-primary bg-primary/5 ring-1 ring-primary" : "hover:bg-muted",
                )}
              >
                <input type="radio" name="metodoEntrega" value={o.value} checked={metodo === o.value} onChange={() => setMetodo(o.value)} className="sr-only" />
                <o.icon className="mt-0.5 size-5 shrink-0 text-primary" />
                <span>
                  <span className="block text-sm font-semibold">{o.title}</span>
                  <span className="block text-xs text-muted-foreground">{o.desc}</span>
                </span>
              </label>
            ))}
          </fieldset>

          {metodo === "DELIVERY" && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field id="distrito" label="Distrito" error={fe?.distrito}>
                <NativeSelect id="distrito" name="distrito" value={distrito} onChange={(e) => setDistrito(e.target.value)} aria-invalid={!!fe?.distrito}>
                  {ZONAS_ENVIO.map((z) => (
                    <option key={z.distrito} value={z.distrito}>
                      {z.distrito} — {z.costo === 0 ? "gratis" : formatSoles(z.costo)}
                    </option>
                  ))}
                </NativeSelect>
              </Field>
              <Field id="direccion" label="Dirección" error={fe?.direccion}>
                <Input id="direccion" name="direccion" placeholder="Av. / Calle, número, Mz, Lote" autoComplete="street-address" aria-invalid={!!fe?.direccion} />
              </Field>
              <Field id="referencia" label="Referencia (opcional)" className="sm:col-span-2">
                <Input id="referencia" name="referencia" placeholder="Frente al parque, casa de dos pisos…" />
              </Field>
            </div>
          )}
          <Field id="notas" label="Notas para el taller (opcional)" className="mt-4">
            <Textarea id="notas" name="notas" rows={2} placeholder="Horario de entrega, piso, color alternativo…" />
          </Field>
        </section>

        <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
          <h2 className="font-bold">3. Pago</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {pasarela === "mercadopago"
              ? "Al confirmar te llevaremos a Mercado Pago para pagar con tarjeta, Yape o PagoEfectivo de forma segura."
              : "Al confirmar pasarás a la pasarela de pago de la tienda (modo de prueba) para pagar con tarjeta o Yape."}
          </p>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5 text-primary" />
            No guardamos los datos de tu tarjeta.
          </p>
        </section>
      </div>

      <aside className="h-fit rounded-2xl bg-card p-5 ring-1 ring-foreground/10 lg:sticky lg:top-24">
        <h2 className="text-lg font-bold">Tu pedido</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((i) => (
            <li key={i.productoId} className="flex items-center gap-3">
              <div className="relative size-12 shrink-0 overflow-hidden rounded-md bg-muted">
                <Image src={i.imagen} alt="" fill sizes="48px" className="object-cover" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{i.nombre}</p>
                <p className="text-xs text-muted-foreground">x{i.cantidad}</p>
              </div>
              <p className="text-sm font-semibold">{formatSoles(i.precio * i.cantidad)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Subtotal</dt>
            <dd>{formatSoles(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted-foreground">Envío</dt>
            <dd>{envio === 0 ? "Gratis" : formatSoles(envio)}</dd>
          </div>
          <div className="flex justify-between border-t pt-3 text-base">
            <dt className="font-semibold">Total</dt>
            <dd className="font-heading text-xl font-extrabold text-primary">{formatSoles(total)}</dd>
          </div>
        </dl>
        <Button type="submit" size="lg" disabled={pending} className="mt-5 h-11 w-full shadow-md shadow-primary/20">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
          {pending ? "Procesando…" : `Confirmar y pagar ${formatSoles(total)}`}
        </Button>
        <p className="mt-3 text-center text-[11px] text-muted-foreground">
          El total final lo calcula el servidor con los precios vigentes.
        </p>
      </aside>
    </form>
  );
}
