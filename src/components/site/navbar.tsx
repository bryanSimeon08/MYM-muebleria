"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingCart, UserRound, LayoutDashboard, Package, LogOut, ChevronDown } from "lucide-react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { navLinks, company } from "@/data/company";
import { AuthDialogs } from "@/components/site/auth-dialogs";
import PillNav from "@/components/reactbits/PillNav";
import { useCart } from "@/lib/cart-store";
import { logout } from "@/app/actions/auth";

export type NavUser = { nombre: string; rol: "CLIENTE" | "ADMIN" } | null;

function CartButton() {
  const { count } = useCart();
  return (
    <Link
      href="/carrito"
      aria-label={`Carrito de compras: ${count} producto${count === 1 ? "" : "s"}`}
      className="relative flex size-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted"
    >
      <ShoppingCart className="size-5" />
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 flex min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold leading-5 text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

function UserMenu({ user }: { user: NonNullable<NavUser> }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const primerNombre = user.nombre.split(" ")[0];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={`Menú de cuenta de ${user.nombre}`}
        className="flex items-center gap-2 rounded-full border bg-card py-1 pr-2.5 pl-1 text-sm font-medium shadow-sm transition-colors hover:bg-muted"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
          {primerNombre.charAt(0).toUpperCase()}
        </span>
        <span className="max-w-24 truncate">{primerNombre}</span>
        <ChevronDown className="size-3.5 text-muted-foreground" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-50 mt-2 w-52 overflow-hidden rounded-xl border bg-popover p-1 text-sm shadow-lg">
          <p className="truncate px-3 py-2 text-xs text-muted-foreground">
            {user.rol === "ADMIN" ? "Administrador" : "Cliente"} · {user.nombre}
          </p>
          {user.rol === "ADMIN" && (
            <Link role="menuitem" href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted">
              <LayoutDashboard className="size-4" /> Panel de administración
            </Link>
          )}
          <Link role="menuitem" href="/cuenta" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted">
            <UserRound className="size-4" /> Mi cuenta
          </Link>
          <Link role="menuitem" href="/cuenta#pedidos" className="flex items-center gap-2 rounded-lg px-3 py-2 hover:bg-muted">
            <Package className="size-4" /> Mis pedidos
          </Link>
          <form action={logout}>
            <button role="menuitem" type="submit" className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-destructive hover:bg-destructive/10">
              <LogOut className="size-4" /> Cerrar sesión
            </button>
          </form>
        </div>
      )}
    </div>
  );
}

export function Navbar({ user }: { user: NavUser }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const active =
    navLinks.find((l) => l.href !== "/" && !l.href.includes("#") && pathname.startsWith(l.href))?.href ??
    (pathname === "/" ? "/" : undefined);

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span className="relative flex size-9 items-center justify-center overflow-hidden rounded-md bg-white ring-1 ring-border">
            <Image src="/images/logo-mark.png" alt="Logo M&M" fill sizes="36px" className="object-contain p-1" />
          </span>
          <span className="text-sm sm:text-base leading-tight">
            {company.shortName}
            <span className="block text-[10px] font-normal text-muted-foreground lg:hidden">
              Mueblería y Taller en Melamine
            </span>
          </span>
        </Link>

        <div className="hidden lg:block">
          <PillNav
            items={navLinks.map((l) => ({ label: l.label, href: l.href }))}
            activeHref={active}
            baseColor="#0d9488"
            hoveredPillTextColor="#ffffff"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <CartButton />
          <div className="hidden lg:block">{user ? <UserMenu user={user} /> : <AuthDialogs />}</div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Abrir menú"
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-4 border-t bg-background px-4 py-4 lg:hidden">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          {user ? <UserMenu user={user} /> : <AuthDialogs />}
        </div>
      )}
    </header>
  );
}
