import Image from "next/image";
import { ShieldCheck, Truck, Package } from "lucide-react";

/** Marco de las páginas /ingresar y /registro. */
export function AuthShell({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 md:items-center">
      <div className="hidden flex-col gap-5 rounded-3xl bg-gradient-to-br from-primary to-secondary-foreground p-8 text-primary-foreground md:flex">
        <div className="relative flex size-14 items-center justify-center overflow-hidden rounded-full bg-white shadow-md">
          <Image src="/images/logo-mark.png" alt="Logo M&M" fill sizes="56px" className="object-contain p-2" />
        </div>
        <h2 className="text-2xl font-bold text-white">Tu cuenta en M&M Mueblería</h2>
        <ul className="space-y-3 text-sm text-white/85">
          <li className="flex gap-2"><Package className="size-5 shrink-0" /> Sigue tus pedidos desde el pago hasta la entrega.</li>
          <li className="flex gap-2"><Truck className="size-5 shrink-0" /> Guarda tus datos de entrega para comprar más rápido.</li>
          <li className="flex gap-2"><ShieldCheck className="size-5 shrink-0" /> Contraseñas cifradas y pagos seguros.</li>
        </ul>
      </div>
      <div className="rounded-3xl bg-card p-6 shadow-sm ring-1 ring-foreground/10 sm:p-8">
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}
