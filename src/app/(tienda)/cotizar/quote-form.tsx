"use client";

import { useActionState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, Send, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { Field, FormAlert } from "@/components/ui/field";
import { crearCotizacion } from "@/app/actions/cotizaciones";
import { whatsappHref } from "@/lib/whatsapp";
import { submitWithoutReset } from "@/lib/submit-without-reset";

const PRESUPUESTOS = ["Menos de S/ 1,500", "S/ 1,500 – 3,000", "S/ 3,000 – 5,000", "Más de S/ 5,000", "Aún no lo sé"];

type Props = {
  tipos: string[];
  user: { nombre: string; email: string; telefono: string | null } | null;
  tipoInicial?: string;
};

export function QuoteForm({ tipos, user, tipoInicial }: Props) {
  const [state, action, pending] = useActionState(crearCotizacion, undefined);

  if (state?.ok) {
    return (
      <div className="flex flex-col items-center rounded-2xl bg-card p-8 text-center ring-1 ring-foreground/10">
        <CheckCircle2 className="size-14 text-primary" />
        <h2 className="mt-3 text-2xl font-bold">¡Solicitud enviada!</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Tu código es <span className="font-mono font-semibold text-foreground">{state.codigo}</span>. El taller la revisa y te responde en menos de 24 horas
          {user ? " (también la verás en Mi cuenta)" : ""}.
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <Button size="lg" nativeButton={false} render={<a href={whatsappHref(state.resumen)} target="_blank" rel="noopener noreferrer" />}>
            <MessageCircle className="size-4" /> Enviar también por WhatsApp
          </Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href={user ? "/cuenta#cotizaciones" : "/tienda"} />}>
            {user ? "Ver mis cotizaciones" : "Ver la tienda"}
          </Button>
        </div>
      </div>
    );
  }

  const fe = state && !state.ok ? state.fieldErrors : undefined;
  return (
    <form action={action} onSubmit={submitWithoutReset(action)} className="flex flex-col gap-5 rounded-2xl bg-card p-6 ring-1 ring-foreground/10" noValidate>
      {state && !state.ok && state.error && <FormAlert>{state.error}</FormAlert>}
      {fe && <FormAlert>Revisa los campos marcados en rojo.</FormAlert>}

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="mb-3 text-sm font-bold">Tus datos</legend>
        <Field id="nombre" label="Nombre" error={fe?.nombre}>
          <Input id="nombre" name="nombre" defaultValue={user?.nombre} autoComplete="name" aria-invalid={!!fe?.nombre} />
        </Field>
        <Field id="email" label="Correo" error={fe?.email}>
          <Input id="email" name="email" type="email" defaultValue={user?.email} autoComplete="email" aria-invalid={!!fe?.email} />
        </Field>
        <Field id="telefono" label="Celular" error={fe?.telefono}>
          <Input id="telefono" name="telefono" type="tel" inputMode="numeric" maxLength={9} placeholder="9XXXXXXXX" defaultValue={user?.telefono ?? ""} aria-invalid={!!fe?.telefono} />
        </Field>
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-sm font-bold">Tu mueble</legend>
        <Field id="tipoMueble" label="Tipo de mueble" error={fe?.tipoMueble}>
          <NativeSelect id="tipoMueble" name="tipoMueble" defaultValue={tipoInicial ?? tipos[0]} aria-invalid={!!fe?.tipoMueble}>
            {tipos.map((t) => (
              <option key={t}>{t}</option>
            ))}
            <option>Otro</option>
          </NativeSelect>
        </Field>
        <Field id="ambiente" label="Ambiente (opcional)">
          <Input id="ambiente" name="ambiente" placeholder="Dormitorio principal, cocina, sala…" />
        </Field>
        <div className="grid grid-cols-3 gap-3 sm:col-span-2">
          <Field id="ancho" label="Ancho (cm)" error={fe?.ancho}>
            <Input id="ancho" name="ancho" type="number" inputMode="numeric" min={20} max={600} placeholder="180" aria-invalid={!!fe?.ancho} />
          </Field>
          <Field id="alto" label="Alto (cm)" error={fe?.alto}>
            <Input id="alto" name="alto" type="number" inputMode="numeric" min={20} max={600} placeholder="240" aria-invalid={!!fe?.alto} />
          </Field>
          <Field id="fondo" label="Fondo (cm)" error={fe?.fondo}>
            <Input id="fondo" name="fondo" type="number" inputMode="numeric" min={20} max={600} placeholder="60" aria-invalid={!!fe?.fondo} />
          </Field>
        </div>
        <Field id="presupuesto" label="Presupuesto aproximado" className="sm:col-span-2">
          <NativeSelect id="presupuesto" name="presupuesto" defaultValue="">
            <option value="">Prefiero no decirlo</option>
            {PRESUPUESTOS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </NativeSelect>
        </Field>
        <Field id="descripcion" label="Cuéntanos qué necesitas" error={fe?.descripcion} className="sm:col-span-2">
          <Textarea
            id="descripcion"
            name="descripcion"
            rows={4}
            placeholder="Ej.: closet de puertas corredizas con espejo, cajonera y zapatera, color nogal."
            aria-invalid={!!fe?.descripcion}
          />
        </Field>
      </fieldset>

      <Button type="submit" size="lg" disabled={pending} className="h-11 shadow-md shadow-primary/20 sm:w-fit sm:px-6">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
        {pending ? "Enviando…" : "Enviar solicitud"}
      </Button>
    </form>
  );
}
