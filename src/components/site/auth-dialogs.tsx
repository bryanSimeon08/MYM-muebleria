"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { X, ArrowRight } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LoginForm, RegisterForm } from "@/components/auth/auth-forms";

/**
 * Inicio de sesión y registro en diálogos (v2.0.0). Antes solo mostraban un
 * aviso (Conflicto 04); ahora llaman a las Server Actions de app/actions/auth
 * que validan contra PostgreSQL y crean la cookie de sesión.
 */
function DialogBrandHeader({
  title,
  description,
  onClose,
}: {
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
      <p className="mt-3 text-xs font-medium uppercase tracking-wide text-white/70">M&M Mueblería</p>
      <DialogHeader className="mt-0.5 text-left">
        <DialogTitle className="text-white">{title}</DialogTitle>
        <DialogDescription className="text-white/80">{description}</DialogDescription>
      </DialogHeader>
    </div>
  );
}

export function AuthDialogs() {
  const pathname = usePathname();
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <Dialog open={loginOpen} onOpenChange={setLoginOpen}>
        <DialogTrigger render={<Button variant="ghost" size="sm" />}>Ingresar</DialogTrigger>
        <DialogContent showCloseButton={false} className="max-h-[92vh] overflow-y-auto sm:max-w-sm">
          <DialogBrandHeader
            title="Iniciar sesión"
            description="Ingresa para comprar, pagar en línea y ver tus pedidos y cotizaciones."
            onClose={() => setLoginOpen(false)}
          />
          <div className="px-0.5">
            <LoginForm next={pathname} idPrefix="dlg-login" />
          </div>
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
        <DialogTrigger render={<Button size="sm" />}>Registrarse</DialogTrigger>
        <DialogContent showCloseButton={false} className="max-h-[92vh] overflow-y-auto sm:max-w-sm">
          <DialogBrandHeader
            title="Crear cuenta"
            description="Regístrate para comprar en línea y hacer seguimiento a tus pedidos."
            onClose={() => setRegisterOpen(false)}
          />
          <div className="px-0.5">
            <RegisterForm next={pathname} idPrefix="dlg-register" />
          </div>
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
