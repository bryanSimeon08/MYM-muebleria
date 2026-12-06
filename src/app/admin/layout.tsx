import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdmin } from "@/lib/auth/dal";
import { db } from "@/lib/db";
import { logout } from "@/app/actions/auth";
import { AdminNav } from "./admin-nav";

export const metadata: Metadata = { title: "Panel de administración | M&M Mueblería" };

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const admin = await requireAdmin();
  const [pagados, nuevas] = await Promise.all([
    db.pedido.count({ where: { estado: "PAGADO" } }),
    db.cotizacion.count({ where: { estado: "NUEVA" } }),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-muted/40 lg:flex-row">
      <aside className="flex flex-col gap-4 bg-gradient-to-b from-[#134e4a] to-[#0a1f1c] p-4 text-white lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:shrink-0">
        <Link href="/admin" className="flex items-center gap-2 font-semibold">
          <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-md bg-white">
            <Image src="/images/logo-mark.png" alt="" fill sizes="36px" className="object-contain p-1" />
          </span>
          <span className="leading-tight">
            M&M Admin
            <span className="block text-[11px] font-normal text-white/60">Panel del taller</span>
          </span>
        </Link>
        <AdminNav badges={{ "/admin/pedidos": pagados, "/admin/cotizaciones": nuevas }} />
        <div className="mt-auto hidden flex-col gap-1 border-t border-white/10 pt-4 text-sm lg:flex">
          <p className="truncate px-3 text-xs text-white/60">{admin.email}</p>
          <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-white/70 hover:bg-white/10 hover:text-white">
            <ExternalLink className="size-4" /> Ver tienda
          </Link>
          <form action={logout}>
            <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-white/70 hover:bg-white/10 hover:text-white">
              <LogOut className="size-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">{children}</main>
    </div>
  );
}
