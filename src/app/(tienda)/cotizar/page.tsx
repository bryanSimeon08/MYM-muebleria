import type { Metadata } from "next";
import { Ruler, PencilRuler, Hammer, Truck } from "lucide-react";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth/dal";
import { QuoteForm } from "./quote-form";

export const metadata: Metadata = {
  title: "Cotiza tu mueble a medida | M&M Mueblería",
  description: "Envía las medidas de tu espacio y recibe el presupuesto de tu mueble en melamina en menos de 24 horas.",
};

const PASOS = [
  { icon: Ruler, title: "1. Envías tus medidas", text: "Aproximadas está bien; luego las confirmamos." },
  { icon: PencilRuler, title: "2. Te enviamos el diseño", text: "Presupuesto y propuesta de colores en menos de 24 h." },
  { icon: Hammer, title: "3. Fabricamos", text: "En nuestro taller de Quilmaná, de 7 a 15 días." },
  { icon: Truck, title: "4. Instalamos", text: "Armado e instalación en tu casa." },
];

export default async function CotizarPage({ searchParams }: PageProps<"/cotizar">) {
  const { tipo } = await searchParams;
  const [user, categorias] = await Promise.all([
    getCurrentUser(),
    db.categoria.findMany({ where: { slug: { not: "servicios" } }, orderBy: { orden: "asc" }, select: { nombre: true } }),
  ]);
  const tipos = categorias.map((c) => c.nombre);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">Proyectos a medida</span>
        <h1 className="text-3xl font-bold sm:text-4xl">Cotiza tu mueble a medida</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Diseñamos según el espacio real de tu casa. Completa el formulario y el taller te responde con un presupuesto sin compromiso.
        </p>
      </div>

      <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {PASOS.map((p) => (
          <li key={p.title} className="flex gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
              <p.icon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-semibold">{p.title}</p>
              <p className="text-xs text-muted-foreground">{p.text}</p>
            </div>
          </li>
        ))}
      </ol>

      <div className="mt-8">
        <QuoteForm
          tipos={tipos}
          tipoInicial={typeof tipo === "string" && tipos.includes(tipo) ? tipo : undefined}
          user={user ? { nombre: user.nombre, email: user.email, telefono: user.telefono } : null}
        />
      </div>
    </div>
  );
}
