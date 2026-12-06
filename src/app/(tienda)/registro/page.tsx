import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Crear cuenta | M&M Mueblería" };

export default async function RegistroPage({ searchParams }: PageProps<"/registro">) {
  const { next } = await searchParams;
  const destino = typeof next === "string" ? next : undefined;
  return (
    <AuthShell title="Crear cuenta" subtitle="Regístrate para comprar en línea y seguir tus pedidos.">
      <RegisterForm next={destino} />
      <p className="mt-5 text-center text-sm text-muted-foreground">
        ¿Ya tienes cuenta?{" "}
        <Link href={destino ? `/ingresar?next=${encodeURIComponent(destino)}` : "/ingresar"} className="font-medium text-primary hover:underline">
          Inicia sesión
        </Link>
      </p>
    </AuthShell>
  );
}
