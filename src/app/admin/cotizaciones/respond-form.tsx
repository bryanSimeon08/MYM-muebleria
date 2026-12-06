"use client";

import { useActionState } from "react";
import { Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { NativeSelect } from "@/components/ui/native-select";
import { FormAlert } from "@/components/ui/field";
import { responderCotizacion, type CotizacionAdminState } from "@/app/actions/admin";
import { ESTADOS_COTIZACION } from "@/components/shop/estado-badge";
import { submitWithoutReset } from "@/lib/submit-without-reset";

type Props = { id: number; estado: string; montoEstimado: number | null; respuesta: string | null };

export function RespondForm({ id, estado, montoEstimado, respuesta }: Props) {
  const action = responderCotizacion.bind(null, id);
  const [state, formAction, pending] = useActionState<CotizacionAdminState, FormData>(action, undefined);
  return (
    <form action={formAction} onSubmit={submitWithoutReset(formAction)} className="mt-3 flex flex-col gap-3 border-t pt-3">
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      {state?.ok && <FormAlert tone="success">Cotización actualizada. El cliente la ve en «Mi cuenta».</FormAlert>}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`estado-${id}`} className="text-xs font-medium">Estado</label>
          <NativeSelect id={`estado-${id}`} name="estado" defaultValue={estado === "NUEVA" ? "RESPONDIDA" : estado} className="mt-1">
            {ESTADOS_COTIZACION.map((e) => (
              <option key={e.value} value={e.value}>{e.label}</option>
            ))}
          </NativeSelect>
        </div>
        <div>
          <label htmlFor={`monto-${id}`} className="text-xs font-medium">Presupuesto (S/)</label>
          <Input id={`monto-${id}`} name="montoEstimado" type="number" step="0.01" min={0} defaultValue={montoEstimado ?? ""} className="mt-1" />
        </div>
      </div>
      <div>
        <label htmlFor={`resp-${id}`} className="text-xs font-medium">Respuesta para el cliente</label>
        <Textarea id={`resp-${id}`} name="respuesta" rows={3} defaultValue={respuesta ?? ""} className="mt-1" placeholder="Hola, para tu closet de 2.20 m el presupuesto es…" />
      </div>
      <Button type="submit" size="sm" disabled={pending} className="w-fit">
        {pending ? <Loader2 className="size-3.5 animate-spin" /> : <Send className="size-3.5" />}
        Guardar respuesta
      </Button>
    </form>
  );
}
