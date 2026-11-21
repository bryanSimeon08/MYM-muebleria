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
import { Mail, Lock, User, LogIn, UserPlus, ArrowRight, X, Info, MessageCircle } from "lucide-react";
import Image from "next/image";
import { whatsappHref } from "@/lib/whatsapp";

/**
 * Interfaz de login/registro (elemento #13 del Avance 1). Todavía no se
 * conecta a Supabase Auth (issue #5): valida los campos en el navegador y, al
 * enviar, avisa que las cuentas estarán disponibles pronto y ofrece WhatsApp
 * (Conflicto 04 del capítulo 5: antes el envío no daba ninguna respuesta).
 */
type NoticeKind = "login" | "register" | "recover";

const NOTICE_TITLE: Record<NoticeKind, string> = {
  login: "El acceso de clientes estará disponible pronto",
  register: "El registro de clientes estará disponible pronto",
  recover: "La recuperación de contraseña estará disponible pronto",
};

function PendingAuthNotice({ kind }: { kind: NoticeKind }) {
  return (
    <div
      role="status"
      className="flex gap-3 rounded-lg border border-primary/30 bg-primary/5 p-3 text-sm"
    >
      <Info className="mt-0.5 size-4 shrink-0 text-primary" />
      <div>
        <p className="font-medium text-foreground">{NOTICE_TITLE[kind]}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Estamos habilitando las cuentas de cliente. Mientras tanto, te
          atendemos y cotizamos por WhatsApp.
        </p>
        <a
          href={whatsappHref()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          <MessageCircle className="size-3.5" />
          Cotizar por WhatsApp
        </a>
      </div>
    </div>
  );
}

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
  const [notice, setNotice] = useState<NoticeKind | null>(null);

  const openLogin = (open: boolean) => {
    setLoginOpen(open);
    setNotice(null);
  };
  const openRegister = (open: boolean) => {
    setRegisterOpen(open);
    setNotice(null);
  };

  return (
    <div className="flex items-center gap-2">
      <Dialog open={loginOpen} onOpenChange={openLogin}>
        <DialogTrigger render={<Button variant="ghost" size="sm" />}>
          Ingresar
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="overflow-hidden sm:max-w-sm">
          <DialogBrandHeader
            eyebrow="M&M Mueblería"
            title="Iniciar sesión"
            description="Ingresa a tu cuenta para ver tus pedidos y cotizaciones."
            onClose={() => openLogin(false)}
          />
          <form
            className="flex flex-col gap-4 px-0.5"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice("login");
            }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="login-email">Correo</Label>
              <div className="relative">
                <FieldIcon icon={Mail} />
                <Input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="tucorreo@correo.com"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="login-password">Contraseña</Label>
                <button
                  type="button"
                  onClick={() => setNotice("recover")}
                  className="text-xs text-primary hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <FieldIcon icon={Lock} />
                <Input
                  id="login-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="pl-9"
                />
              </div>
            </div>
            {notice && notice !== "register" && <PendingAuthNotice kind={notice} />}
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
                openLogin(false);
                openRegister(true);
              }}
            >
              Regístrate
            </button>
          </p>
        </DialogContent>
      </Dialog>

      <Dialog open={registerOpen} onOpenChange={openRegister}>
        <DialogTrigger render={<Button size="sm" />}>
          Registrarse
        </DialogTrigger>
        <DialogContent showCloseButton={false} className="overflow-hidden sm:max-w-sm">
          <DialogBrandHeader
            eyebrow="M&M Mueblería"
            title="Crear cuenta"
            description="Regístrate para hacer seguimiento a tus pedidos y cotizaciones."
            onClose={() => openRegister(false)}
          />
          <form
            className="flex flex-col gap-4 px-0.5"
            onSubmit={(e) => {
              e.preventDefault();
              setNotice("register");
            }}
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-name">Nombre completo</Label>
              <div className="relative">
                <FieldIcon icon={User} />
                <Input
                  id="register-name"
                  required
                  autoComplete="name"
                  placeholder="Tu nombre"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-email">Correo</Label>
              <div className="relative">
                <FieldIcon icon={Mail} />
                <Input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="tucorreo@correo.com"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="register-password">Contraseña</Label>
              <div className="relative">
                <FieldIcon icon={Lock} />
                <Input
                  id="register-password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="Mínimo 6 caracteres"
                  className="pl-9"
                />
              </div>
            </div>
            {notice === "register" && <PendingAuthNotice kind="register" />}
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
                openRegister(false);
                openLogin(true);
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
