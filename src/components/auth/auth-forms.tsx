"use client";

import { useActionState } from "react";
import { Mail, Lock, User, Phone, LogIn, UserPlus, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormAlert } from "@/components/ui/field";
import { login, register } from "@/app/actions/auth";
import { submitWithoutReset } from "@/lib/submit-without-reset";

function IconInput({ icon: Icon, ...props }: React.ComponentProps<typeof Input> & { icon: typeof Mail }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input className="pl-9" {...props} />
    </div>
  );
}

export function LoginForm({ next, idPrefix = "login" }: { next?: string; idPrefix?: string }) {
  const [state, action, pending] = useActionState(login, undefined);
  const fe = state?.fieldErrors;
  return (
    <form action={action} onSubmit={submitWithoutReset(action)} className="flex flex-col gap-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      <Field id={`${idPrefix}-email`} label="Correo" error={fe?.email}>
        <IconInput
          icon={Mail}
          id={`${idPrefix}-email`}
          name="email"
          type="email"
          autoComplete="email"
          placeholder="tucorreo@correo.com"
          aria-invalid={!!fe?.email}
          aria-describedby={fe?.email ? `${idPrefix}-email-error` : undefined}
          required
        />
      </Field>
      <Field id={`${idPrefix}-password`} label="Contraseña" error={fe?.password}>
        <IconInput
          icon={Lock}
          id={`${idPrefix}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={!!fe?.password}
          aria-describedby={fe?.password ? `${idPrefix}-password-error` : undefined}
          required
        />
      </Field>
      <Button type="submit" size="lg" disabled={pending} className="mt-1 shadow-md shadow-primary/20">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <LogIn className="size-4" />}
        {pending ? "Ingresando…" : "Ingresar"}
      </Button>
    </form>
  );
}

export function RegisterForm({ next, idPrefix = "register" }: { next?: string; idPrefix?: string }) {
  const [state, action, pending] = useActionState(register, undefined);
  const fe = state?.fieldErrors;
  return (
    <form action={action} onSubmit={submitWithoutReset(action)} className="flex flex-col gap-4" noValidate>
      {next && <input type="hidden" name="next" value={next} />}
      {state?.error && <FormAlert>{state.error}</FormAlert>}
      <Field id={`${idPrefix}-nombre`} label="Nombre completo" error={fe?.nombre}>
        <IconInput icon={User} id={`${idPrefix}-nombre`} name="nombre" autoComplete="name" placeholder="Tu nombre" aria-invalid={!!fe?.nombre} required />
      </Field>
      <Field id={`${idPrefix}-email`} label="Correo" error={fe?.email}>
        <IconInput icon={Mail} id={`${idPrefix}-email`} name="email" type="email" autoComplete="email" placeholder="tucorreo@correo.com" aria-invalid={!!fe?.email} required />
      </Field>
      <Field id={`${idPrefix}-telefono`} label="Celular (opcional)" error={fe?.telefono} hint="Para coordinar la entrega por WhatsApp.">
        <IconInput icon={Phone} id={`${idPrefix}-telefono`} name="telefono" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="9XXXXXXXX" maxLength={9} aria-invalid={!!fe?.telefono} />
      </Field>
      <Field id={`${idPrefix}-password`} label="Contraseña" error={fe?.password} hint="Mínimo 8 caracteres, con letras y números.">
        <IconInput icon={Lock} id={`${idPrefix}-password`} name="password" type="password" autoComplete="new-password" placeholder="Mínimo 8 caracteres" aria-invalid={!!fe?.password} required />
      </Field>
      <Button type="submit" size="lg" disabled={pending} className="mt-1 shadow-md shadow-primary/20">
        {pending ? <Loader2 className="size-4 animate-spin" /> : <UserPlus className="size-4" />}
        {pending ? "Creando cuenta…" : "Crear cuenta"}
      </Button>
    </form>
  );
}
