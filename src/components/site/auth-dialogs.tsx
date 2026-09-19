"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Mail, Lock, User, LogIn, UserPlus, ArrowRight, X } from "lucide-react";
import Image from "next/image";

/**
 * Solo interfaz visual de login/registro (elemento #13 del Avance 1).
 * Todavía no se conecta a Supabase Auth ni valida nada.
 */
function FieldIcon({ icon: Icon }: { icon: typeof Mail }) {
  return (
    <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
  );
}

function DialogBrandHeader({
  eyebrow,
  title,
  description,
  onClose,
}: {
  eyebrow: string;
  title: string;
  description: string;
  onClose: () => void;
}) {
  return (
    <div className="relative -mx-4 -mt-4 mb-2 rounded-t-xl bg-gradient-to-br from-primary to-secondary-foreground px-6 pb-8 pt-6 text-primary-foreground">
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
      >
        <X className="size-4" />
        <span className="sr-only">Cerrar</span>
      </button>
      <div className="relative flex size-11 items-center justify-center overflow-hidden rounded-full bg-white shadow-md">
        <Image src="/images/logo-mark.png" alt="Logo M&M" fill sizes="44px" className="object-contain p-1.5" />
      </div>
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-white/70">
        {eyebrow}
      </p>
      <DialogHeader className="mt-0.5 text-left">
        <DialogTitle className="text-white">{title}</DialogTitle>
        <DialogDescription className="text-white/80">{description}</DialogDescription>
      </DialogHeader>
    </div>
  );
}

export function AuthDialogs() {
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogTrigger render={<Button variant="ghost" size="sm" />}>
          Ingresar
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="overflow-hidden sm:max-w-sm">
          <DialogBrandHeader
            eyebrow="M&M Mueblería"
            title="Iniciar sesión"
            description="Ingresa a tu cuenta para ver tus pedidos y cotizaciones."
            onClose={() => setLoginOpen(false)}
          />
          <form className="flex flex-col gap-4 px-0.5" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-email">Correo</Label>
              <div className="relative">
                <FieldIcon icon={Mail} />
                <Input id="login-email" type="email" placeholder="tucorreo@correo.com" className="pl-9" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Contraseña</Label>
                <a href="#" className="text-xs text-primary hover:underline">
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div className="relative">
                <FieldIcon icon={Lock} />
                <Input id="login-password" type="password" placeholder="••••••••" className="pl-9" />
              </div>
            </div>
            <Button type="submit" size="lg" className="mt-1 shadow-md shadow-primary/20">
              <LogIn className="size-4" />
              Ingresar
            </Button>
          </form>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            ¿Aún no tienes cuenta?{" "}
            <button
              type="button"
              className="font-medium text-primary hover:underline"
              onClick={() => {
                setLoginOpen(false);
                setRegisterOpen(true);
              }}
            >
              Regístrate
            </button>
          </p>
        </DialogContent>
      </Dialog>

      <Dialog open={registerOpen} onOpenChange={setRegisterOpen}>
        <DialogTrigger render={<Button size="sm" />}>
          Registrarse
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="overflow-hidden sm:max-w-sm">
          <DialogBrandHeader
            eyebrow="M&M Mueblería"
            title="Crear cuenta"
            description="Regístrate para hacer seguimiento a tus pedidos y cotizaciones."
            onClose={() => setRegisterOpen(false)}
          />
          <form className="flex flex-col gap-4 px-0.5" onSubmit={(e) => e.preventDefault()}>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-name">Nombre completo</Label>
              <div className="relative">
                <FieldIcon icon={User} />
                <Input id="register-name" placeholder="Tu nombre" className="pl-9" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-email">Correo</Label>
              <div className="relative">
                <FieldIcon icon={Mail} />
                <Input id="register-email" type="email" placeholder="tucorreo@correo.com" className="pl-9" />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-password">Contraseña</Label>
              <div className="relative">
                <FieldIcon icon={Lock} />
                <Input id="register-password" type="password" placeholder="••••••••" className="pl-9" />
              </div>
            </div>
            <Button type="submit" size="lg" className="mt-1 shadow-md shadow-primary/20">
              <UserPlus className="size-4" />
              Crear cuenta
            </Button>
          </form>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            ¿Ya tienes cuenta?{" "}
            <button
              type="button"
              className="inline-flex items-center gap-0.5 font-medium text-primary hover:underline"
              onClick={() => {
                setRegisterOpen(false);
                setLoginOpen(true);
              }}
            >
              Inicia sesión
              <ArrowRight className="size-3" />
            </button>
          </p>
        </DialogContent>
      </Dialog>
    </div>
  );
}
