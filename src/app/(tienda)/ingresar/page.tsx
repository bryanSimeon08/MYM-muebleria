import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Iniciar sesión | M&M Mueblería" };

export default async function IngresarPage({ searchParams }: PageProps<"/ingresar">) {
  const { next } = await searchParams;
  const destino = typeof next === "string" ? next : undefined;
  return (
    <AuthShell
      title="Iniciar sesión"
      subtitle={destino === "/checkout" ? "Ingresa para terminar tu compra." : "Bienvenido de nuevo."}
    >
      <LoginForm next={destino} />
      <p className="mt-5 text-center text-sm text-muted-foreground">
        ¿Aún no tienes cuenta?{" "}
        <Link href={destino ? `/registro?next=${encodeURIComponent(destino)}` : "/registro"} className="font-medium text-primary hover:underline">
          Regístrate gratis
        </Link>
      </p>
    </AuthShell>
  );
}
