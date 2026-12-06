"use client";

import { useActionState, useState } from "react";
import { CreditCard, Smartphone, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormAlert } from "@/components/ui/field";
import { pagarSimulado, type PagoSimuladoState } from "@/app/actions/pedidos";
import { formatearNumeroTarjeta, marcaTarjeta } from "@/lib/pagos/tarjeta";
import { cn } from "@/lib/utils";
import { submitWithoutReset } from "@/lib/submit-without-reset";

const MARCAS: Record<string, string> = { visa: "VISA", mastercard: "Mastercard", amex: "American Express", diners: "Diners Club" };

export function PaymentForm({ pedidoId, total }: { pedidoId: string; total: string }) {
  const action = pagarSimulado.bind(null, pedidoId);
  const [state, formAction, pending] = useActionState<PagoSimuladoState, FormData>(action, undefined);
  const [medio, setMedio] = useState<"tarjeta" | "yape">("tarjeta");
  const [numero, setNumero] = useState("");
  const [venc, setVenc] = useState("");
  const fe = state?.fieldErrors;
  const marca = marcaTarjeta(numero);

  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="medio" value={medio} />
      <div className="grid grid-cols-2 gap-2" role="tablist" aria-label="Medio de pago">
        {([
          { v: "tarjeta", icon: CreditCard, label: "Tarjeta" },
          { v: "yape", icon: Smartphone, label: "Yape" },
        ] as const).map((m) => (
          <button
            key={m.v}
            type="button"
            role="tab"
            aria-selected={medio === m.v}
            onClick={() => setMedio(m.v)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-semibold transition-colors",
              medio === m.v ? "border-primary bg-primary/5 text-primary ring-1 ring-primary" : "hover:bg-muted",
            )}
          >
            <m.icon className="size-4" /> {m.label}
          </button>
        ))}
      </div>

      {state?.error && <FormAlert>{state.error}</FormAlert>}

      {medio === "tarjeta" ? (
        <>
          <Field id="numero" label="Número de tarjeta" error={fe?.numero}>
            <div className="relative">
              <Input
                id="numero"
                name="numero"
                inputMode="numeric"
                autoComplete="cc-number"
                placeholder="4111 1111 1111 1111"
                value={numero}
                onChange={(e) => setNumero(formatearNumeroTarjeta(e.target.value))}
                aria-invalid={!!fe?.numero}
                className="h-10 pr-28 font-mono tracking-wider"
              />
              {marca && (
                <span className="absolute top-1/2 right-2 -translate-y-1/2 rounded bg-muted px-1.5 py-0.5 text-[10px] font-bold text-muted-foreground">
                  {MARCAS[marca]}
                </span>
              )}
            </div>
          </Field>
          <Field id="titular" label="Nombre del titular" error={fe?.titular}>
            <Input id="titular" name="titular" autoComplete="cc-name" placeholder="Como figura en la tarjeta" className="h-10 uppercase" aria-invalid={!!fe?.titular} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field id="vencimiento" label="Vencimiento" error={fe?.vencimiento}>
              <Input
                id="vencimiento"
                name="vencimiento"
                inputMode="numeric"
                autoComplete="cc-exp"
                placeholder="MM/AA"
                maxLength={5}
                value={venc}
                onChange={(e) => {
                  const d = e.target.value.replace(/\D/g, "").slice(0, 4);
                  setVenc(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
                }}
                className="h-10 font-mono"
                aria-invalid={!!fe?.vencimiento}
              />
            </Field>
            <Field id="cvv" label="CVV" error={fe?.cvv}>
              <Input id="cvv" name="cvv" type="password" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} className="h-10 font-mono" aria-invalid={!!fe?.cvv} />
            </Field>
          </div>
        </>
      ) : (
        <>
          <p className="rounded-lg bg-[#742284]/10 p-3 text-xs text-[#742284]">
            Abre Yape, ve a <strong>Código de aprobación</strong> y escribe aquí el código de 6 dígitos (en modo de prueba sirve cualquiera menos 000000).
          </p>
          <Field id="celular" label="Celular asociado a Yape" error={fe?.celular}>
            <Input id="celular" name="celular" type="tel" inputMode="numeric" maxLength={9} placeholder="9XXXXXXXX" className="h-10" aria-invalid={!!fe?.celular} />
          </Field>
          <Field id="codigo" label="Código de aprobación" error={fe?.codigo}>
            <Input id="codigo" name="codigo" inputMode="numeric" maxLength={6} placeholder="123456" className="h-10 font-mono tracking-[0.4em]" aria-invalid={!!fe?.codigo} />
          </Field>
        </>
      )}

      <Button type="submit" size="lg" disabled={pending} className="mt-1 h-11 shadow-md shadow-primary/20">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <Lock className="size-4" />}
        {pending ? "Procesando pago…" : `Pagar ${total}`}
      </Button>
    </form>
  );
}
